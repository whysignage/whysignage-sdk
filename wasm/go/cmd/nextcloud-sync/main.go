//go:build wasm

package main

import (
	"encoding/json"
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
	sdk.EmitEvent("nextcloud.sync.ready", `{"protocol":"webdav","status":"ready"}`)
	return 0
}

func handleEvent(payload string) int32 {
	sdk.KVSet("last_event", payload)
	var data map[string]any
	_ = json.Unmarshal([]byte(payload), &data)

	var syncURL string
	for _, key := range []string{"sync_url", "webdav_url", "feed_url"} {
		if raw, ok := data[key].(string); ok && strings.TrimSpace(raw) != "" {
			syncURL = strings.TrimSpace(raw)
			break
		}
	}
	if syncURL == "" {
		if stored, ok := sdk.KVGet("sync_url"); ok {
			syncURL = strings.TrimSpace(stored)
		}
	}
	if syncURL == "" {
		sdk.EmitEvent("nextcloud.sync.completed", `{"ok":true,"fetched":false}`)
		return 0
	}
	resp, err := sdk.HTTPFetch("GET", syncURL, "")
	if err != nil {
		sdk.Log(sdk.LogError, "nextcloud sync fetch error: "+err.Error())
		return -1
	}
	sdk.KVSet("last_sync_body", resp)
	sdk.EmitEvent("nextcloud.sync.completed", `{"ok":true,"fetched":true}`)
	return 0
}

func main() {}
