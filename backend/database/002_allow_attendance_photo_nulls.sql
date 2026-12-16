ALTER TABLE attendances
  MODIFY COLUMN photo_storage_key VARCHAR(500) NULL,
  MODIFY COLUMN photo_original_name VARCHAR(255) NULL,
  MODIFY COLUMN photo_mime_type VARCHAR(50) NULL,
  MODIFY COLUMN photo_size_bytes INT NULL;
