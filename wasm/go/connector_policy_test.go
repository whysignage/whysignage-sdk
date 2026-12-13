package sdk

import (
	"encoding/json"
	"testing"
)

func TestConnectorEventProjectsDocumentedMetadata(t *testing.T) {
	ev, err := ReadConnectorEvent(`{"name":"trigger_fired","rule_id":"synthetic-rule","source":"manual_test","note":"not part of the connector schema"}`)
	if err != nil {
		t.Fatal(err)
	}
	if !ConnectorEventAllowed("device_online, trigger_fired", ev.Name) {
		t.Fatal("configured event was not selected")
	}
	out, err := json.Marshal(ev)
	if err != nil {
		t.Fatal(err)
	}
	if got, want := string(out), `{"name":"trigger_fired","rule_id":"synthetic-rule","source":"manual_test"}`; got != want {
		t.Errorf("projection %s, expected %s", got, want)
	}
}

func TestWebDAVConfiguredCollectionResolvesRelativeListing(t *testing.T) {
	base, err := ConfiguredEndpoint("https://files.example.test/remote.php/dav/files/demo", true)
	if err != nil {
		t.Fatal(err)
	}
	dir, err := WebDAVCollectionPath(base, "DigitalSignage/Featured Albums")
	if err != nil {
		t.Fatal(err)
	}
	rel, title, err := WebDAVMediaPath(dir, "slide%201.png")
	if err != nil {
		t.Fatal(err)
	}
	if got, want := rel.String(), "https://files.example.test/remote.php/dav/files/demo/DigitalSignage/Featured%20Albums/slide%201.png"; got != want {
		t.Errorf("resolved media %s, expected %s", got, want)
	}
	if title != "slide 1.png" {
		t.Errorf("wrong display title: %s", title)
	}
}
