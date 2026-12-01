package sdk

import "testing"

func TestEventRouter(t *testing.T) {
	ResetEventHandlers()

	if code := DispatchEvent("unregistered.event", "{}"); code != -1 {
		t.Fatalf("expected -1 for unregistered event, got %d", code)
	}

	var gotExact string
	RegisterEventHandler("config.updated", func(payload string) int32 {
		gotExact = payload
		return 7
	})
	if code := DispatchEvent("config.updated", `{"interval":30}`); code != 7 || gotExact != `{"interval":30}` {
		t.Fatalf("unexpected exact dispatch result code=%d payload=%q", code, gotExact)
	}

	var gotWildcard string
	RegisterEventHandler("*", func(payload string) int32 {
		gotWildcard = payload
		return 3
	})
	if code := DispatchEvent("other.event", `{"ok":true}`); code != 3 || gotWildcard != `{"ok":true}` {
		t.Fatalf("unexpected wildcard dispatch result code=%d payload=%q", code, gotWildcard)
	}

	RegisterEventHandler("config.updated", nil)
	if code := DispatchEvent("config.updated", `{"fallback":true}`); code != 3 || gotWildcard != `{"fallback":true}` {
		t.Fatalf("expected fallback to wildcard after unregistering exact handler, got %d", code)
	}
}
