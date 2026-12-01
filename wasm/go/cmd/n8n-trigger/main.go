//go:build wasm

package main

import (
	"encoding/json"
	"strconv"
	"strings"
	"time"

	sdk "github.com/whysignage/whysignage-sdk/wasm/go"
)

func init() {
	sdk.RegisterEventHandler("*", handleEvent)
}

//go:wasmexport plugin_init
func plugin_init() int32 {
	sdk.Log(sdk.LogInfo, "com.whysignage.n8n initialized")
	sdk.KVSet("status", "ready")
	sdk.EmitEvent("n8n.trigger.ready", `{"mode":"webhook","status":"ready","hmac":"sha256"}`)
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
	sdk.KVSet("last_trigger", payload)
	var data map[string]any
	_ = json.Unmarshal([]byte(payload), &data)

	if w := stringField(data, "webhook_url"); w != "" {
		sdk.KVSet("n8n.webhook_url", w)
	}
	if s := stringField(data, "webhook_secret"); s != "" {
		sdk.KVSet("n8n.webhook_secret", s)
	}

	webhookURL := firstNonEmpty(
		stringField(data, "webhook_url"),
		kvString("n8n.webhook_url", "webhook_url"),
	)
	if webhookURL == "" {
		sdk.EmitEvent("n8n.webhook.dispatched", `{"ok":true,"forwarded":false}`)
		return 0
	}

	secret := firstNonEmpty(
		stringField(data, "webhook_secret"),
		kvString("n8n.webhook_secret", "webhook_secret"),
	)
	headers := map[string]string{
		"Content-Type": "application/json",
	}
	ts := strconv.FormatInt(time.Now().UTC().Unix(), 10)
	headers["X-WhySignage-Timestamp"] = ts
	if secret != "" {
		headers["X-WhySignage-Signature"] = sdk.SignWebhookPayloadHMAC(secret, ts, payload)
	}

	resp, err := sdk.HTTPFetchWithHeaders("POST", webhookURL, headers, payload)
	if err != nil {
		sdk.Log(sdk.LogError, "n8n webhook fetch error: "+err.Error())
		return -1
	}
	sdk.KVSet("last_response", resp)
	sdk.EmitEvent("n8n.webhook.dispatched", `{"ok":true,"forwarded":true,"signed":`+strconv.FormatBool(secret != "")+`}`)
	return 0
}

func main() {}
