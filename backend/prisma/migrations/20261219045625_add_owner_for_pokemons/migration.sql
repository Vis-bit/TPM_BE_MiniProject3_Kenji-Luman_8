-- AlterTable
ALTER TABLE `pokemon_entries` MODIFY `user_id` INTEGER NOT NULL DEFAULT 0;

-- AddForeignKey
ALTER TABLE `pokemon_entries` ADD CONSTRAINT `pokemon_entries_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
