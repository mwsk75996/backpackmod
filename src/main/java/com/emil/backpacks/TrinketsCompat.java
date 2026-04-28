package com.emil.backpacks;

import dev.emi.trinkets.api.TrinketsApi;
import net.minecraft.item.ItemStack;
import net.minecraft.server.network.ServerPlayerEntity;

public class TrinketsCompat {

    public static boolean openEquippedBackpack(ServerPlayerEntity player) {
        var component = TrinketsApi.getTrinketComponent(player);
        if (component.isEmpty()) return false;

        var equipped = component.get().getEquipped(stack -> stack.getItem() instanceof BackpackItem);
        if (equipped.isEmpty()) return false;

        var ref = equipped.get(0).getLeft();
        ItemStack backpackStack = ref.inventory().getStack(ref.index());
        if (!(backpackStack.getItem() instanceof BackpackItem backpackItem)) return false;

        BackpackInventory inventory = new BackpackInventory(backpackStack, backpackItem.getTier().getSlotCount());
        player.openHandledScreen(backpackItem.createScreenFactory(backpackStack, inventory));
        return true;
    }
}
