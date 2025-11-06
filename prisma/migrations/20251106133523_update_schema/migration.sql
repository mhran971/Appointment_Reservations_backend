-- AlterTable
ALTER TABLE `treatment` ADD COLUMN `quantity` INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE `visit` ADD COLUMN `doctorNotes` VARCHAR(191) NULL,
    ADD COLUMN `visitDate` DATETIME(3) NULL;
