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
	if _, ok := sdk.KVGet("ha.discovery_prefix"); !ok {
		sdk.KVSet("ha.discovery_prefix", "homeassistant")
	}
	if _, ok := sdk.KVGet("discovery_prefix"); !ok {
		sdk.KVSet("discovery_prefix", "homeassistant")
	}
	sdk.EmitEvent("ha.discovery.ready", `{"component":"media_player","discovery_prefix":"homeassistant","status":"ready"}`)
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

func persistConfigFields(data map[string]any) {
	mappings := map[string]string{
		"ha_url":           "ha.ha_url",
		"webhook_url":      "ha.ha_url",
		"token":            "ha.token",
		"ha_token":         "ha.token",
		"broker":           "ha.broker",
		"discovery_prefix": "ha.discovery_prefix",
		"topic_filter":     "ha.topic_filter",
		"topicFilter":      "ha.topic_filter",
		"entity_id":        "ha.entity_id",
	}
	for srcKey, kvKey := range mappings {
		if val := stringField(data, srcKey); val != "" {
			sdk.KVSet(kvKey, val)
		}
	}
}

func handleEvent(payload string) int32 {
	sdk.KVSet("last_event", payload)
	var data map[string]any
	if err := json.Unmarshal([]byte(payload), &data); err != nil {
		sdk.Log(sdk.LogWarn, "home-assistant received non-json event")
		sdk.EmitEvent("ha.state.synced", `{"ok":true,"forwarded":false}`)
		return 0
	}
	persistConfigFields(data)

	targetURL := firstNonEmpty(
		stringField(data, "ha_url", "webhook_url"),
		kvString("ha.ha_url", "ha_url", "ha_webhook_url"),
	)
	broker := firstNonEmpty(
		stringField(data, "broker", "mqtt_broker"),
		kvString("ha.broker", "broker"),
	)

	if targetURL == "" && broker == "" {
		sdk.EmitEvent("ha.state.synced", `{"ok":true,"forwarded":false}`)
		return 0
	}

	if targetURL != "" {
		token := firstNonEmpty(
			stringField(data, "token", "ha_token"),
			kvString("ha.token", "ha_token", "token"),
		)
		headers := map[string]string{
			"Content-Type": "application/json",
		}
		if token != "" {
			headers["Authorization"] = "Bearer " + token
		}

		resp, err := sdk.HTTPFetchWithHeaders("POST", targetURL, headers, payload)
		if err != nil {
			sdk.Log(sdk.LogError, "home-assistant http fetch error: "+err.Error())
			return -1
		}
		sdk.KVSet("last_response", resp)
	}

	if broker != "" {
		discoveryPrefix := firstNonEmpty(
			stringField(data, "discovery_prefix"),
			kvString("ha.discovery_prefix", "discovery_prefix"),
			"homeassistant",
		)
		entityID := firstNonEmpty(
			stringField(data, "entity_id"),
			kvString("ha.entity_id"),
			"whysignage",
		)
		topic := firstNonEmpty(
			stringField(data, "topic", "topic_filter", "topicFilter"),
			kvString("ha.topic_filter"),
			discoveryPrefix+"/media_player/"+entityID+"/state",
		)
		if rc := sdk.MQTTPublish(broker, topic, payload); rc != 0 {
			sdk.Log(sdk.LogError, "home-assistant mqtt publish failed")
			return -1
		}
		sdk.KVSet("last_mqtt_topic", topic)
	}

	sdk.EmitEvent("ha.state.synced", `{"ok":true,"forwarded":true}`)
	return 0
}

func main() {}
