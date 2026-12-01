//go:build wasm

package main

import sdk "github.com/whysignage/whysignage-sdk/wasm/go"

//go:wasmexport plugin_init
func plugin_init() int32 {
	sdk.Log(sdk.LogInfo, "com.whysignage.hello-ticker started")
	sdk.KVSet("default_message", "WhySignage — Open-Source Multi-Zone Digital Signage")
	sdk.EmitEvent("hello_ticker.ready", `{"status":"ok"}`)
	return 0
}

func main() {}
