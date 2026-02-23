SDK := $(shell xcrun --sdk macosx --show-sdk-path)
CC := clang
CFLAGS := -std=c11 -Wall -Wextra -Werror -Iinclude -Isrc -isysroot $(SDK)
OBJCFLAGS := -fobjc-arc
LDFLAGS := -framework Foundation -framework ApplicationServices -framework CoreGraphics

BUILD_DIR := build
PERMISSIONS_PROBE_BIN := $(BUILD_DIR)/qz_permissions_probe
PERMISSIONS_OBJS := \
	$(BUILD_DIR)/qz_permissions.o \
	$(BUILD_DIR)/qz_permissions_bridge.o \
	$(BUILD_DIR)/qz_permissions_probe.o

.PHONY: permissions-probe clean

permissions-probe: $(PERMISSIONS_PROBE_BIN)

$(PERMISSIONS_PROBE_BIN): $(PERMISSIONS_OBJS)
	$(CC) $(CFLAGS) $(OBJCFLAGS) $(PERMISSIONS_OBJS) -o $@ $(LDFLAGS)

$(BUILD_DIR)/qz_permissions.o: src/qz_permissions.c include/qz_permissions.h src/qz_permissions_internal.h | $(BUILD_DIR)
	$(CC) $(CFLAGS) -c src/qz_permissions.c -o $@

$(BUILD_DIR)/qz_permissions_bridge.o: src/qz_permissions_bridge.m include/qz_permissions.h src/qz_permissions_internal.h | $(BUILD_DIR)
	$(CC) $(CFLAGS) $(OBJCFLAGS) -c src/qz_permissions_bridge.m -o $@

$(BUILD_DIR)/qz_permissions_probe.o: tools/qz_permissions_probe.c include/qz_permissions.h | $(BUILD_DIR)
	$(CC) $(CFLAGS) -c tools/qz_permissions_probe.c -o $@

$(BUILD_DIR):
	mkdir -p $(BUILD_DIR)

clean:
	rm -rf $(BUILD_DIR)
