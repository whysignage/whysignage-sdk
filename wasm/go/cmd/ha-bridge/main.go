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
	sdk.Log(sdk.LogInfo, "com.whysignage.home-assistant initialized")
	sdk.KVSet("status", "ready")
	if _, ok := sdk.KVGet("discovery_prefix"); !ok {
		sdk.KVSet("discovery_prefix", "homeassistant")
	}
	sdk.EmitEvent("ha.discovery.ready", `{"component":"media_player","discovery_prefix":"homeassistant","status":"ready"}`)
	return 0
}

func handleEvent(payload string) int32 {
	sdk.KVSet("last_event", payload)
	var data map[string]any
	if err := json.Unmarshal([]byte(payload), &data); err != nil {
		sdk.Log(sdk.LogWarn, "home-assistant received non-json event")
		sdk.EmitEvent("ha.state.synced", `{"ok":true,"forwarded":false}`)
		return 0
	}
	targetURL, _ := data["ha_url"].(string)
	if strings.TrimSpace(targetURL) == "" {
		targetURL, _ = data["webhook_url"].(string)
	}
	if strings.TrimSpace(targetURL) == "" {
		if stored, ok := sdk.KVGet("ha_webhook_url"); ok {
			targetURL = stored
		}
	}
	targetURL = strings.TrimSpace(targetURL)
	if targetURL == "" {
		sdk.EmitEvent("ha.state.synced", `{"ok":true,"forwarded":false}`)
		return 0
	}
	resp, err := sdk.HTTPFetch("POST", targetURL, payload)
	if err != nil {
		sdk.Log(sdk.LogError, "home-assistant http fetch error: "+err.Error())
		return -1
	}
	sdk.KVSet("last_response", resp)
	sdk.EmitEvent("ha.state.synced", `{"ok":true,"forwarded":true}`)
	return 0
}

func main() {}
