//go:build wasm

package main

import (
	"encoding/json"
	"strings"

	sdk "github.com/whysignage/whysignage-sdk/wasm/go"
)

func init() { sdk.RegisterEventHandler("*", handleEvent) }

//go:wasmexport plugin_init
func plugin_init() int32 {
	sdk.KVSet("status", "ready")
	sdk.EmitEvent("ha.discovery.ready", `{"component":"media_player","status":"ready"}`)
	return 0
}

func handleEvent(payload string) int32 {
	event, err := sdk.ReadConnectorEvent(payload)
	if err != nil {
		return -1
	}
	if !sdk.ConnectorEventAllowed("device_online,device_offline,ha.sync", event.Name) {
		return 0
	}
	target := sdk.ConfiguredSetting("ha_url", "ha.ha_url", "ha_webhook_url")
	broker := sdk.ConfiguredSetting("broker", "ha.broker")
	if target == "" && broker == "" {
		sdk.EmitEvent("ha.state.synced", `{"ok":true,"forwarded":false}`)
		return 0
	}
	body, err := json.Marshal(event)
	if err != nil {
		return -1
	}
	if target != "" {
		token := sdk.ConfiguredSetting("token", "ha.token", "ha_token")
		endpoint, err := sdk.ConfiguredEndpoint(target, token != "")
		if err != nil {
			sdk.Log(sdk.LogError, "home-assistant endpoint is invalid")
			return -1
		}
		headers := map[string]string{"Content-Type": "application/json"}
		if token != "" {
			headers["Authorization"] = "Bearer " + token
		}
		if _, err := sdk.HTTPFetchWithHeaders("POST", endpoint.String(), headers, string(body)); err != nil {
			sdk.Log(sdk.LogError, "home-assistant delivery failed")
			return -1
		}
	}
	if broker != "" {
		if strings.EqualFold(sdk.ConfiguredSetting("tls_enabled", "ha.tls_enabled"), "true") &&
			!strings.HasPrefix(strings.ToLower(broker), "mqtts://") {
			sdk.Log(sdk.LogError, "home-assistant TLS broker needs mqtts://")
			return -1
		}
		topic := sdk.ConfiguredSetting("topic", "topic_filter", "ha.topic_filter")
		if topic == "" || strings.ContainsAny(topic, "+#") {
			prefix := sdk.ConfiguredSetting("discovery_prefix", "ha.discovery_prefix")
			if prefix == "" {
				prefix = "homeassistant"
			}
			entity := sdk.ConfiguredSetting("entity_id", "ha.entity_id")
			if entity == "" {
				entity = "whysignage"
			}
			topic = strings.Trim(prefix, "/") + "/media_player/" + strings.Trim(entity, "/") + "/state"
		}
		if strings.ContainsAny(topic, "+#\x00") || sdk.MQTTPublish(broker, topic, string(body)) != 0 {
			sdk.Log(sdk.LogError, "home-assistant MQTT delivery failed")
			return -1
		}
	}
	sdk.EmitEvent("ha.state.synced", `{"ok":true,"forwarded":true}`)
	return 0
}

func main() {}
