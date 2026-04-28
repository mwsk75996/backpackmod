package com.emil.backpacks;

import net.fabricmc.fabric.api.screenhandler.v1.ExtendedScreenHandlerFactory;
import net.minecraft.entity.player.PlayerEntity;
import net.minecraft.entity.player.PlayerInventory;
import net.minecraft.item.Item;
import net.minecraft.item.ItemStack;
import net.minecraft.screen.ScreenHandler;
import net.minecraft.server.network.ServerPlayerEntity;
import net.minecraft.text.Text;
import net.minecraft.util.ActionResult;
import net.minecraft.util.Hand;
import net.minecraft.world.World;

public class BackpackItem extends Item {
    private final BackpackTier tier;

    public BackpackItem(BackpackTier tier, Item.Settings settings) {
        super(settings);
        this.tier = tier;
    }

    public BackpackTier getTier() {
        return tier;
    }

    public ExtendedScreenHandlerFactory<Integer> createScreenFactory(ItemStack stack, BackpackInventory inventory) {
        return new ExtendedScreenHandlerFactory<Integer>() {
            @Override
            public Integer getScreenOpeningData(ServerPlayerEntity player) {
                return tier.getRows();
            }

            @Override
            public ScreenHandler createMenu(int syncId, PlayerInventory playerInventory, PlayerEntity player) {
                return new BackpackScreenHandler(syncId, playerInventory, inventory, tier.getRows());
            }

            @Override
            public Text getDisplayName() {
                return Text.translatable("item.backpackmod." + tier.getId() + "_backpack");
            }
        };
    }

    @Override
    public ActionResult use(World world, PlayerEntity user, Hand hand) {
        ItemStack stack = user.getStackInHand(hand);
        if (!world.isClient()) {
            BackpackInventory inventory = new BackpackInventory(stack, tier.getSlotCount());
            user.openHandledScreen(createScreenFactory(stack, inventory));
        }
        return ActionResult.SUCCESS;
    }
}
