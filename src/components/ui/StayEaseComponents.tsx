/**
 * StayEase UI Components Library
 * Reusable components dengan branding StayEase
 */

import React from "react";
import { TYPOGRAPHY, BUTTON_VARIANTS, BUTTON_SIZES, BADGE_VARIANTS } from "@/lib/theme";

// ============================================================================
// BADGE COMPONENT
// ============================================================================

type BadgeVariant = keyof typeof BADGE_VARIANTS;

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: "sm" | "md" | "lg";
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ variant = "default", size = "sm", className = "", ...props }, ref) => {
    const sizeClass = {
      sm: "px-2 py-1 text-xs",
      md: "px-2.5 py-1.5 text-sm",
      lg: "px-3 py-2 text-base",
    }[size];

    return (
      <span
        ref={ref}
        className={`inline-flex items-center rounded-full font-medium ${sizeClass} ${BADGE_VARIANTS[variant]} ${className}`}
        {...props}
      />
    );
  }
);
Badge.displayName = "Badge";

// ============================================================================
// ALERT COMPONENT
// ============================================================================

type AlertVariant = "default" | "success" | "warning" | "danger";

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  title?: string;
  description?: string;
}

const alertStyles: Record<AlertVariant, string> = {
  default: "bg-stayease-canvas border-stayease-border text-stayease-ink",
  success: "bg-green-50 border-stayease-success text-stayease-success",
  warning: "bg-orange-50 border-stayease-warning text-stayease-warning",
  danger: "bg-red-50 border-stayease-danger text-stayease-danger",
};

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ variant = "default", title, description, className = "", ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={`rounded-lg border-l-4 p-4 ${alertStyles[variant]} ${className}`}
        {...props}
      >
        {title && <h4 className={`${TYPOGRAPHY.heading} mb-1`}>{title}</h4>}
        {description && <p className={`${TYPOGRAPHY.body} text-sm`}>{description}</p>}
      </div>
    );
  }
);
Alert.displayName = "Alert";

// ============================================================================
// DIVIDER COMPONENT
// ============================================================================

interface DividerProps extends React.HTMLAttributes<HTMLHRElement> {
  label?: string;
}

export const Divider = React.forwardRef<HTMLHRElement, DividerProps>(
  ({ label, className = "", ...props }, ref) => {
    if (!label) {
      return <hr ref={ref} className={`border-t border-stayease-border ${className}`} {...props} />;
    }

    return (
      <div ref={ref as any} className={`flex items-center gap-4 ${className}`}>
        <hr className="flex-1 border-t border-stayease-border" />
        <span className={`${TYPOGRAPHY.caption} text-gray-500`}>{label}</span>
        <hr className="flex-1 border-t border-stayease-border" />
      </div>
    );
  }
);
Divider.displayName = "Divider";

// ============================================================================
// SKELETON COMPONENT (Loading State)
// ============================================================================

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "text" | "circular" | "rectangular";
  height?: string;
  width?: string;
}

export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ variant = "rectangular", height = "1rem", width = "100%", className = "", ...props }, ref) => {
    const variantClass = {
      text: "rounded",
      circular: "rounded-full",
      rectangular: "rounded-lg",
    }[variant];

    return (
      <div
        ref={ref}
        className={`animate-pulse bg-gradient-to-r from-gray-200 to-gray-100 ${variantClass} ${className}`}
        style={{ height, width }}
        {...props}
      />
    );
  }
);
Skeleton.displayName = "Skeleton";

// ============================================================================
// RATING COMPONENT
// ============================================================================

interface RatingProps extends React.HTMLAttributes<HTMLDivElement> {
  rating: number;
  maxRating?: number;
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
  onRatingChange?: (rating: number) => void;
}

export const Rating = React.forwardRef<HTMLDivElement, RatingProps>(
  (
    {
      rating,
      maxRating = 5,
      size = "md",
      interactive = false,
      onRatingChange,
      className = "",
      ...props
    },
    ref
  ) => {
    const sizeClass = {
      sm: "w-4 h-4",
      md: "w-5 h-5",
      lg: "w-6 h-6",
    }[size];

    return (
      <div ref={ref} className={`flex gap-1 ${className}`} {...props}>
        {Array.from({ length: maxRating }).map((_, i) => (
          <button
            key={i}
            onClick={() => interactive && onRatingChange?.(i + 1)}
            disabled={!interactive}
            className={`${sizeClass} transition-colors ${
              i < rating ? "text-yellow-400" : "text-gray-300"
            } ${interactive ? "cursor-pointer hover:text-yellow-300" : "cursor-default"}`}
          >
            ★
          </button>
        ))}
      </div>
    );
  }
);
Rating.displayName = "Rating";

// ============================================================================
// PRICE DISPLAY COMPONENT
// ============================================================================

interface PriceDisplayProps extends React.HTMLAttributes<HTMLDivElement> {
  amount: number;
  currency?: string;
  size?: "sm" | "md" | "lg";
  highlight?: boolean;
}

export const PriceDisplay = React.forwardRef<HTMLDivElement, PriceDisplayProps>(
  ({ amount, currency = "IDR", size = "md", highlight = false, className = "", ...props }, ref) => {
    const sizeClass = {
      sm: "text-sm",
      md: "text-base",
      lg: "text-lg",
    }[size];

    const formatted = new Intl.NumberFormat(currency === "IDR" ? "id-ID" : "en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: currency === "IDR" ? 0 : 2,
    }).format(amount);

    return (
      <div
        ref={ref}
        className={`${sizeClass} font-semibold ${
          highlight ? "text-stayease-primary" : "text-stayease-ink"
        } ${className}`}
        {...props}
      >
        {formatted}
      </div>
    );
  }
);
PriceDisplay.displayName = "PriceDisplay";

// ============================================================================
// BADGE STATUS COMPONENT
// ============================================================================

type StatusType = "pending" | "paid" | "confirmed" | "checked_in" | "checked_out" | "completed" | "cancelled";

interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: StatusType;
  size?: "sm" | "md" | "lg";
}

const statusConfig: Record<StatusType, { label: string; variant: BadgeVariant }> = {
  pending: { label: "Pending", variant: "warning" },
  paid: { label: "Paid", variant: "success" },
  confirmed: { label: "Confirmed", variant: "primary" },
  checked_in: { label: "Checked In", variant: "primary" },
  checked_out: { label: "Checked Out", variant: "default" },
  completed: { label: "Completed", variant: "success" },
  cancelled: { label: "Cancelled", variant: "danger" },
};

export const StatusBadge = React.forwardRef<HTMLSpanElement, StatusBadgeProps>(
  ({ status, size = "md", ...props }, ref) => {
    const { label, variant } = statusConfig[status];
    return <Badge ref={ref} variant={variant} size={size} {...props}>{label}</Badge>;
  }
);
StatusBadge.displayName = "StatusBadge";

// ============================================================================
// EMPTY STATE COMPONENT
// ============================================================================

interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ icon, title, description, action, className = "", ...props }, ref) => {
    return (
      <div ref={ref} className={`text-center py-12 ${className}`} {...props}>
        {icon && <div className="mb-4 flex justify-center text-4xl">{icon}</div>}
        <h3 className={`${TYPOGRAPHY.heading} mb-2`}>{title}</h3>
        {description && <p className={`${TYPOGRAPHY.body} text-gray-500 mb-4`}>{description}</p>}
        {action && <div className="mt-6">{action}</div>}
      </div>
    );
  }
);
EmptyState.displayName = "EmptyState";

export default {
  Badge,
  Alert,
  Divider,
  Skeleton,
  Rating,
  PriceDisplay,
  StatusBadge,
  EmptyState,
};
