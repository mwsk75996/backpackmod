package com.emil.backpacks.client;

import com.emil.backpacks.ModScreenHandlers;
import com.emil.backpacks.OpenBackpackPayload;
import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.fabric.api.client.event.lifecycle.v1.ClientTickEvents;
import net.fabricmc.fabric.api.client.keybinding.v1.KeyBindingHelper;
import net.fabricmc.fabric.api.client.networking.v1.ClientPlayNetworking;
import net.minecraft.client.gui.screen.ingame.HandledScreens;
import net.minecraft.client.option.KeyBinding;
import net.minecraft.client.util.InputUtil;
import net.minecraft.util.Identifier;
import org.lwjgl.glfw.GLFW;

public class BackpackModClient implements ClientModInitializer {
    public static KeyBinding OPEN_BACKPACK_KEY;

    private static final KeyBinding.Category BACKPACK_CATEGORY =
            KeyBinding.Category.create(Identifier.of("backpackmod", "backpacks"));

    @Override
    public void onInitializeClient() {
        HandledScreens.register(ModScreenHandlers.BACKPACK_SCREEN_HANDLER, BackpackScreen::new);

        OPEN_BACKPACK_KEY = KeyBindingHelper.registerKeyBinding(new KeyBinding(
                "key.backpackmod.open_backpack",
                InputUtil.Type.KEYSYM,
                GLFW.GLFW_KEY_B,
                BACKPACK_CATEGORY
        ));

        ClientTickEvents.END_CLIENT_TICK.register(client -> {
            while (OPEN_BACKPACK_KEY.wasPressed()) {
                ClientPlayNetworking.send(new OpenBackpackPayload());
            }
        });
    }
}
