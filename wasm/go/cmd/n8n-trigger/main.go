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
	sdk.Log(sdk.LogInfo, "com.whysignage.n8n initialized")
	sdk.KVSet("status", "ready")
	sdk.EmitEvent("n8n.trigger.ready", `{"mode":"webhook","status":"ready"}`)
	return 0
}

func handleEvent(payload string) int32 {
	sdk.KVSet("last_trigger", payload)
	var data map[string]any
	_ = json.Unmarshal([]byte(payload), &data)

	webhookURL, _ := data["webhook_url"].(string)
	if strings.TrimSpace(webhookURL) == "" {
		if stored, ok := sdk.KVGet("webhook_url"); ok {
			webhookURL = stored
		}
	}
	webhookURL = strings.TrimSpace(webhookURL)
	if webhookURL == "" {
		sdk.EmitEvent("n8n.webhook.dispatched", `{"ok":true,"forwarded":false}`)
		return 0
	}
	resp, err := sdk.HTTPFetch("POST", webhookURL, payload)
	if err != nil {
		sdk.Log(sdk.LogError, "n8n webhook fetch error: "+err.Error())
		return -1
	}
	sdk.KVSet("last_response", resp)
	sdk.EmitEvent("n8n.webhook.dispatched", `{"ok":true,"forwarded":true}`)
	return 0
}

func main() {}
