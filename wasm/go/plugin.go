// SPDX-License-Identifier: MIT
//go:build wasm

package sdk

import (
	"encoding/json"
	"fmt"
	"sync"
	"unsafe"
)

//go:wasmimport whysignage ws_log
func hostLog(level int32, ptr uint32, length uint32)

//go:wasmimport whysignage ws_kv_get
func hostKVGet(keyPtr, keyLen, outPtr, outCap uint32) int32

//go:wasmimport whysignage ws_kv_set
func hostKVSet(keyPtr, keyLen, valPtr, valLen uint32) int32

//go:wasmimport whysignage ws_emit_event
func hostEmitEvent(namePtr, nameLen, payloadPtr, payloadLen uint32) int32

//go:wasmimport whysignage ws_http_fetch
func hostHTTPFetch(methodPtr, methodLen, urlPtr, urlLen, bodyPtr, bodyLen, outPtr, outCap uint32) int32

//go:wasmimport whysignage ws_http_fetch_ex
func hostHTTPFetchEx(methodPtr, methodLen, urlPtr, urlLen, hdrPtr, hdrLen, bodyPtr, bodyLen, outPtr, outCap uint32) int32

//go:wasmimport whysignage ws_mqtt_publish
func hostMQTTPublish(brokerPtr, brokerLen, topicPtr, topicLen, payloadPtr, payloadLen uint32) int32

//go:wasmimport whysignage ws_ingest_media
func hostIngestMedia(urlPtr, urlLen, titlePtr, titleLen uint32) int32

var (
	allocMu     sync.Mutex
	allocations = make(map[uint32][]byte)
)

// Alloc allocates a guest linear-memory buffer kept alive until Dealloc so hosts can write payloads.
//
//go:wasmexport alloc
func Alloc(size uint32) uint32 {
	if size == 0 {
		size = 1
	}
	buf := make([]byte, size)
	ptr := uint32(uintptr(unsafe.Pointer(&buf[0])))
	allocMu.Lock()
	allocations[ptr] = buf
	allocMu.Unlock()
	return ptr
}

// WsMalloc aliases Alloc for hosts expecting the ws_malloc export name.
//
//go:wasmexport ws_malloc
func WsMalloc(size uint32) uint32 {
	return Alloc(size)
}

// Dealloc releases a linear-memory buffer previously allocated with Alloc.
//
//go:wasmexport dealloc
func Dealloc(ptr uint32) {
	allocMu.Lock()
	delete(allocations, ptr)
	allocMu.Unlock()
}

//go:wasmexport plugin_on_event
func pluginOnEvent(namePtr, nameLen, payloadPtr, payloadLen uint32) int32 {
	var name, payload string
	if namePtr != 0 && nameLen > 0 {
		ns := unsafe.Slice((*byte)(unsafe.Pointer(uintptr(namePtr))), nameLen)
		name = string(ns)
	}
	if payloadPtr != 0 && payloadLen > 0 {
		ps := unsafe.Slice((*byte)(unsafe.Pointer(uintptr(payloadPtr))), payloadLen)
		payload = string(ps)
	}
	return DispatchEvent(name, payload)
}

// Log sends a log message to the WhySignage WASM host.
func Log(level LogLevel, msg string) {
	if len(msg) == 0 {
		return
	}
	b := []byte(msg)
	hostLog(int32(level), uint32(uintptr(unsafe.Pointer(&b[0]))), uint32(len(b)))
}

// KVSet stores a value in the plugin's isolated key-value namespace.
func KVSet(key, val string) int32 {
	kb := []byte(key)
	vb := []byte(val)
	var kPtr, vPtr uint32
	if len(kb) > 0 {
		kPtr = uint32(uintptr(unsafe.Pointer(&kb[0])))
	}
	if len(vb) > 0 {
		vPtr = uint32(uintptr(unsafe.Pointer(&vb[0])))
	}
	return hostKVSet(kPtr, uint32(len(kb)), vPtr, uint32(len(vb)))
}

// KVGetWithCap retrieves a key using a caller-specified buffer capacity.
// Returns (value, true) on success, or ("", false) when absent or oversized.
func KVGetWithCap(key string, capacity int) (string, bool) {
	kb := []byte(key)
	if len(kb) == 0 || capacity <= 0 {
		return "", false
	}
	buf := make([]byte, capacity)
	n := hostKVGet(
		uint32(uintptr(unsafe.Pointer(&kb[0]))),
		uint32(len(kb)),
		uint32(uintptr(unsafe.Pointer(&buf[0]))),
		uint32(len(buf)),
	)
	if n < 0 {
		return "", false
	}
	if int(n) > len(buf) {
		n = int32(len(buf))
	}
	return string(buf[:n]), true
}

// KVGet retrieves a value from the plugin's isolated key-value namespace,
// progressively growing buffer sizes when a host signals truncation (-2).
func KVGet(key string) (string, bool) {
	kb := []byte(key)
	if len(kb) == 0 {
		return "", false
	}
	for _, capSize := range KVBufferSizes {
		buf := make([]byte, capSize)
		n := hostKVGet(
			uint32(uintptr(unsafe.Pointer(&kb[0]))),
			uint32(len(kb)),
			uint32(uintptr(unsafe.Pointer(&buf[0]))),
			uint32(len(buf)),
		)
		if n >= 0 {
			if int(n) > len(buf) {
				n = int32(len(buf))
			}
			return string(buf[:n]), true
		}
		if n != -2 {
			return "", false
		}
	}
	return "", false
}

// EmitEvent dispatches a named event payload to the WhySignage host.
func EmitEvent(name, payloadJSON string) int32 {
	nb := []byte(name)
	pb := []byte(payloadJSON)
	var nPtr, pPtr uint32
	if len(nb) > 0 {
		nPtr = uint32(uintptr(unsafe.Pointer(&nb[0])))
	}
	if len(pb) > 0 {
		pPtr = uint32(uintptr(unsafe.Pointer(&pb[0])))
	}
	return hostEmitEvent(nPtr, uint32(len(nb)), pPtr, uint32(len(pb)))
}

// HTTPFetch performs a host-mediated HTTP GET or POST request, growing the output buffer on -2 truncation.
func HTTPFetch(method, targetURL, body string) (string, error) {
	if method == "" {
		method = "GET"
	}
	mb := []byte(method)
	ub := []byte(targetURL)
	if len(ub) == 0 {
		return "", fmt.Errorf("empty URL")
	}
	bb := []byte(body)
	var bPtr uint32
	if len(bb) > 0 {
		bPtr = uint32(uintptr(unsafe.Pointer(&bb[0])))
	}
	sizes := append([]int(nil), KVBufferSizes...)
	sizes = append(sizes, 1<<20)
	for _, capSize := range sizes {
		buf := make([]byte, capSize)
		n := hostHTTPFetch(
			uint32(uintptr(unsafe.Pointer(&mb[0]))),
			uint32(len(mb)),
			uint32(uintptr(unsafe.Pointer(&ub[0]))),
			uint32(len(ub)),
			bPtr,
			uint32(len(bb)),
			uint32(uintptr(unsafe.Pointer(&buf[0]))),
			uint32(len(buf)),
		)
		if n >= 0 {
			if int(n) > len(buf) {
				n = int32(len(buf))
			}
			return string(buf[:n]), nil
		}
		if n != -2 {
			return "", fmt.Errorf("ws_http_fetch failed with code %d", n)
		}
	}
	return "", fmt.Errorf("ws_http_fetch response exceeded maximum buffer size")
}

// HTTPFetchWithHeaders performs a host-mediated HTTP GET, POST, or PROPFIND request with custom headers.
func HTTPFetchWithHeaders(method, targetURL string, headers map[string]string, body string) (string, error) {
	if method == "" {
		method = "GET"
	}
	mb := []byte(method)
	ub := []byte(targetURL)
	if len(ub) == 0 {
		return "", fmt.Errorf("empty URL")
	}
	var hb []byte
	if len(headers) > 0 {
		raw, err := json.Marshal(headers)
		if err != nil {
			return "", fmt.Errorf("marshal headers: %w", err)
		}
		hb = raw
	}
	bb := []byte(body)
	var hPtr, bPtr uint32
	if len(hb) > 0 {
		hPtr = uint32(uintptr(unsafe.Pointer(&hb[0])))
	}
	if len(bb) > 0 {
		bPtr = uint32(uintptr(unsafe.Pointer(&bb[0])))
	}
	sizes := append([]int(nil), KVBufferSizes...)
	sizes = append(sizes, 1<<20)
	for _, capSize := range sizes {
		buf := make([]byte, capSize)
		n := hostHTTPFetchEx(
			uint32(uintptr(unsafe.Pointer(&mb[0]))),
			uint32(len(mb)),
			uint32(uintptr(unsafe.Pointer(&ub[0]))),
			uint32(len(ub)),
			hPtr,
			uint32(len(hb)),
			bPtr,
			uint32(len(bb)),
			uint32(uintptr(unsafe.Pointer(&buf[0]))),
			uint32(len(buf)),
		)
		if n >= 0 {
			if int(n) > len(buf) {
				n = int32(len(buf))
			}
			return string(buf[:n]), nil
		}
		if n != -2 {
			return "", fmt.Errorf("ws_http_fetch_ex failed with code %d", n)
		}
	}
	return "", fmt.Errorf("ws_http_fetch_ex response exceeded maximum buffer size")
}

// MQTTPublish publishes a message to an MQTT broker through the WhySignage WASM host sandbox.
func MQTTPublish(brokerAddr, topic, payload string) int32 {
	bb := []byte(brokerAddr)
	tb := []byte(topic)
	pb := []byte(payload)
	if len(bb) == 0 || len(tb) == 0 {
		return -1
	}
	var pPtr uint32
	if len(pb) > 0 {
		pPtr = uint32(uintptr(unsafe.Pointer(&pb[0])))
	}
	return hostMQTTPublish(
		uint32(uintptr(unsafe.Pointer(&bb[0]))),
		uint32(len(bb)),
		uint32(uintptr(unsafe.Pointer(&tb[0]))),
		uint32(len(tb)),
		pPtr,
		uint32(len(pb)),
	)
}

// IngestMedia asks the WhySignage host to ingest a remote media URL into the workspace CAS storage.
func IngestMedia(sourceURL, title string) int32 {
	ub := []byte(sourceURL)
	if len(ub) == 0 {
		return -1
	}
	tb := []byte(title)
	var tPtr uint32
	if len(tb) > 0 {
		tPtr = uint32(uintptr(unsafe.Pointer(&tb[0])))
	}
	return hostIngestMedia(
		uint32(uintptr(unsafe.Pointer(&ub[0]))),
		uint32(len(ub)),
		tPtr,
		uint32(len(tb)),
	)
}
