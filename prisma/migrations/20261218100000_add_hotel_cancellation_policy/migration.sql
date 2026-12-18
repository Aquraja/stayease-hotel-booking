ALTER TABLE "hotels"
ADD COLUMN "cancellationPolicy" TEXT NOT NULL DEFAULT 'Free cancellation up to 24 hours before check-in';
