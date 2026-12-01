//go:build wasm

package main

import (
	"encoding/json"
	"net/url"
	"path"
	"strings"

	sdk "github.com/whysignage/whysignage-sdk/wasm/go"
)

func init() {
	sdk.RegisterEventHandler("*", handleEvent)
}

//go:wasmexport plugin_init
func plugin_init() int32 {
	sdk.Log(sdk.LogInfo, "com.whysignage.nextcloud initialized")
	sdk.KVSet("status", "ready")
	sdk.EmitEvent("nextcloud.sync.ready", `{"protocol":"webdav","method":"PROPFIND","status":"ready"}`)
	return 0
}

func firstNonEmpty(values ...string) string {
	for _, v := range values {
		if trimmed := strings.TrimSpace(v); trimmed != "" {
			return trimmed
		}
	}
	return ""
}

func stringField(data map[string]any, keys ...string) string {
	for _, key := range keys {
		if raw, ok := data[key].(string); ok && strings.TrimSpace(raw) != "" {
			return strings.TrimSpace(raw)
		}
	}
	return ""
}

func kvString(keys ...string) string {
	for _, key := range keys {
		if val, ok := sdk.KVGet(key); ok && strings.TrimSpace(val) != "" {
			return strings.TrimSpace(val)
		}
	}
	return ""
}

func handleEvent(payload string) int32 {
	sdk.KVSet("last_event", payload)
	var data map[string]any
	_ = json.Unmarshal([]byte(payload), &data)

	if u := stringField(data, "webdav_url", "webdavUrl", "sync_url"); u != "" {
		sdk.KVSet("nc.webdav_url", u)
	}
	if p := stringField(data, "remote_path", "remotePath"); p != "" {
		sdk.KVSet("nc.remote_path", p)
	}
	if usr := stringField(data, "username"); usr != "" {
		sdk.KVSet("nc.username", usr)
	}
	if pw := stringField(data, "app_password", "password"); pw != "" {
		sdk.KVSet("nc.app_password", pw)
	}

	syncURL := firstNonEmpty(
		stringField(data, "sync_url", "webdav_url", "webdavUrl", "feed_url"),
		kvString("nc.webdav_url", "sync_url"),
	)
	if syncURL == "" {
		sdk.EmitEvent("nextcloud.sync.completed", `{"ok":true,"fetched":false,"files_count":0}`)
		return 0
	}

	remotePath := firstNonEmpty(
		stringField(data, "remote_path", "remotePath"),
		kvString("nc.remote_path"),
	)
	if remotePath != "" && !strings.HasSuffix(strings.TrimRight(syncURL, "/"), strings.TrimRight(remotePath, "/")) {
		syncURL = strings.TrimRight(syncURL, "/") + "/" + strings.TrimLeft(remotePath, "/")
	}

	username := firstNonEmpty(stringField(data, "username"), kvString("nc.username"))
	password := firstNonEmpty(stringField(data, "app_password", "password"), kvString("nc.app_password"))

	headers := map[string]string{
		"Depth":        "1",
		"Content-Type": "application/xml; charset=utf-8",
	}
	if username != "" && password != "" {
		headers["Authorization"] = sdk.BuildBasicAuthHeader(username, password)
	}

	method := "PROPFIND"
	reqBody := sdk.DefaultWebDAVPropfindBody()
	if strings.EqualFold(stringField(data, "method"), "GET") {
		method = "GET"
		reqBody = ""
		delete(headers, "Depth")
		delete(headers, "Content-Type")
	}

	resp, err := sdk.HTTPFetchWithHeaders(method, syncURL, headers, reqBody)
	if err != nil {
		sdk.Log(sdk.LogError, "nextcloud sync fetch error: "+err.Error())
		return -1
	}
	sdk.KVSet("last_sync_body", resp)

	hrefs, parseErr := sdk.ParseWebDAVPropfindHrefs(resp)
	if parseErr != nil {
		hrefs = nil
	}

	ingestedCount := 0
	ingestMediaURL := func(rawCandidate string) {
		trimmed := strings.TrimSpace(rawCandidate)
		if trimmed == "" || strings.HasSuffix(trimmed, "/") {
			return
		}
		lower := strings.ToLower(trimmed)
		isMedia := false
		for _, ext := range []string{".mp4", ".webm", ".png", ".jpg", ".jpeg", ".webp", ".svg", ".pdf", ".mp3", ".wav"} {
			if strings.HasSuffix(lower, ext) {
				isMedia = true
				break
			}
		}
		if !isMedia {
			return
		}
		resolved := trimmed
		if baseU, errB := url.Parse(syncURL); errB == nil {
			if refU, errR := url.Parse(trimmed); errR == nil {
				resolved = baseU.ResolveReference(refU).String()
			}
		}
		title := path.Base(trimmed)
		if rc := sdk.IngestMedia(resolved, title); rc == 0 {
			ingestedCount++
		} else {
			sdk.Log(sdk.LogWarn, "nextcloud media ingest skipped for "+resolved)
		}
	}

	if explicitURL := stringField(data, "ingest_url"); explicitURL != "" {
		ingestMediaURL(explicitURL)
	}
	for _, href := range hrefs {
		ingestMediaURL(href)
	}

	filesJSON, _ := json.Marshal(map[string]any{
		"ok":             true,
		"fetched":        true,
		"files_count":    len(hrefs),
		"ingested_count": ingestedCount,
		"files":          hrefs,
	})
	sdk.KVSet("last_sync_files", string(filesJSON))
	sdk.EmitEvent("nextcloud.sync.completed", string(filesJSON))
	return 0
}

func main() {}
