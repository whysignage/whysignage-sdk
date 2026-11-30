//go:build !wasm

package sdk_test

import (
	"testing"

	sdk "github.com/whysignage/whysignage-sdk/wasm/go"
)

func TestMQTTPublishAndIngestMediaStubs(t *testing.T) {
	defer func() {
		sdk.SetStubMQTTHandler(nil)
		sdk.SetStubMediaIngestHandler(nil)
	}()

	sdk.SetStubMQTTHandler(func(brokerAddr, topic, payload string) int32 {
		if brokerAddr == "" || topic == "" {
			return -1
		}
		return 0
	})
	sdk.SetStubMediaIngestHandler(func(sourceURL, title string) int32 {
		if sourceURL == "" {
			return -1
		}
		return 0
	})

	if rc := sdk.MQTTPublish("tcp://broker.example.com:1883", "homeassistant/media_player/k1/state", `{"state":"on"}`); rc != 0 {
		t.Fatalf("expected MQTTPublish rc=0, got %d", rc)
	}
	if rc := sdk.MQTTPublish("", "topic", "{}"); rc == 0 {
		t.Fatalf("expected empty broker to fail")
	}

	if rc := sdk.IngestMedia("https://nc.example.com/remote.php/dav/files/bot/promo.mp4", "promo.mp4"); rc != 0 {
		t.Fatalf("expected IngestMedia rc=0, got %d", rc)
	}
	if rc := sdk.IngestMedia("", "empty"); rc == 0 {
		t.Fatalf("expected empty sourceURL to fail")
	}

	msgs := sdk.StubMQTTMessages()
	if len(msgs) == 0 || msgs[len(msgs)-1].Topic != "homeassistant/media_player/k1/state" {
		t.Fatalf("unexpected stub MQTT messages: %+v", msgs)
	}
	ingests := sdk.StubMediaIngests()
	if len(ingests) == 0 || ingests[len(ingests)-1].Title != "promo.mp4" {
		t.Fatalf("unexpected stub media ingests: %+v", ingests)
	}
}
