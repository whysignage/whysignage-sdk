//go:build wasm

package main

import (
	"encoding/json"
	"strconv"
	"time"

	sdk "github.com/whysignage/whysignage-sdk/wasm/go"
)

func init() { sdk.RegisterEventHandler("*", handleEvent) }

//go:wasmexport plugin_init
func plugin_init() int32 {
	sdk.KVSet("status", "ready")
	sdk.EmitEvent("n8n.trigger.ready", `{"mode":"webhook","status":"ready","hmac":"sha256"}`)
	return 0
}

func handleEvent(payload string) int32 {
	event, err := sdk.ReadConnectorEvent(payload)
	if err != nil {
		return -1
	}
	filter := sdk.ConfiguredSetting("event_filter", "n8n.event_filter")
	if filter == "" {
		filter = "trigger_fired"
	}
	if !sdk.ConnectorEventAllowed(filter, event.Name) {
		return 0
	}
	target := sdk.ConfiguredSetting("webhook_url", "n8n.webhook_url")
	if target == "" {
		sdk.EmitEvent("n8n.webhook.dispatched", `{"ok":true,"forwarded":false}`)
		return 0
	}
	secret := sdk.ConfiguredSetting("webhook_secret", "n8n.webhook_secret")
	endpoint, err := sdk.ConfiguredEndpoint(target, true)
	if err != nil || secret == "" {
		sdk.Log(sdk.LogError, "n8n requires HTTPS and an HMAC signing secret")
		return -1
	}
	body, err := json.Marshal(event)
	if err != nil {
		return -1
	}
	ts := strconv.FormatInt(time.Now().UTC().Unix(), 10)
	headers := map[string]string{
		"Content-Type":           "application/json",
		"X-WhySignage-Timestamp": ts,
		"X-WhySignage-Signature": sdk.SignWebhookPayloadHMAC(secret, ts, string(body)),
	}
	if _, err := sdk.HTTPFetchWithHeaders("POST", endpoint.String(), headers, string(body)); err != nil {
		sdk.Log(sdk.LogError, "n8n webhook delivery failed")
		return -1
	}
	sdk.EmitEvent("n8n.webhook.dispatched", `{"ok":true,"forwarded":true,"signed":true}`)
	return 0
}

func main() {}
