"use client";

import React, { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { MapPin, Loader2, Home, Briefcase, Tag } from "lucide-react";
import { toast } from "sonner";

interface AddAddressSidebarProps {
  userEmail: string;
  isOpen: boolean;
  onClose: () => void;
  onAddressAdded?: () => Promise<void>;
  isFirstAddress?: boolean;
}

export function AddAddressSidebar({
  userEmail,
  isOpen,
  onClose,
  onAddressAdded,
  isFirstAddress = false,
}: AddAddressSidebarProps) {
  const [isPending, startTransition] = useTransition();

  const initialFormState = {
    fullName: "", // Receiver Name
    phone: "",
    building: "", // Flat / House / Building / Tower
    street: "", // Street / Locality / Area
    landmark: "", // Nearby Landmark
    city: "",
    state: "",
    zip: "", // ZIP / Pincode
    country: "India",
    type: "home", // home, work, other
    isDefault: isFirstAddress,
  };

  const [formData, setFormData] = useState(initialFormState);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.fullName ||
      !formData.phone ||
      !formData.building ||
      !formData.street ||
      !formData.city ||
      !formData.state ||
      !formData.zip ||
      !formData.country
    ) {
      toast.error("Please fill in all required fields marked with *");
      return;
    }

    startTransition(async () => {
      try {
        // Construct full street address for backward compatibility with Sanity schema
        const fullStreetAddress = [
          formData.building,
          formData.street,
          formData.landmark ? `Landmark: ${formData.landmark}` : "",
        ]
          .filter(Boolean)
          .join(", ");

        const payload = {
          name: formData.fullName, // Main name (Receiver name)
          fullName: formData.fullName,
          address: fullStreetAddress,
          building: formData.building,
          street: formData.street,
          landmark: formData.landmark,
          city: formData.city,
          state: formData.state,
          zip: formData.zip,
          country: formData.country,
          phone: formData.phone,
          type: formData.type,
          isDefault: formData.isDefault,
        };

        const response = await fetch("/api/user/addresses", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Failed to create address");
        }

        toast.success("Address saved successfully!");
        setFormData(initialFormState);
        onClose();

        if (onAddressAdded) {
          await onAddressAdded();
        } else {
          window.location.reload();
        }
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to add address"
        );
        console.error("Address creation error:", error);
      }
    });
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleOpenChange = (open: boolean) => {
    if (!open && !isPending) {
      onClose();
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md flex flex-col h-full p-0"
      >
        <SheetHeader className="p-6 pb-2 border-b">
          <SheetTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary" />
            {isFirstAddress ? "Add Your First Address" : "Add New Address"}
          </SheetTitle>
          <SheetDescription>
            Add a new delivery address for {userEmail}
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col flex-1 overflow-hidden"
        >
          {/* Scrollable Form Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {/* Address Type Tag */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Save Address As</Label>
              <div className="flex gap-2">
                {[
                  { id: "home", label: "Home", icon: Home },
                  { id: "work", label: "Work", icon: Briefcase },
                  { id: "other", label: "Other", icon: Tag },
                ].map((item) => {
                  const Icon = item.icon;
                  const isSelected = formData.type === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleInputChange("type", item.id)}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium rounded-md border transition-all ${
                        isSelected
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background border-input hover:bg-accent"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Receiver Name & Phone */}
            <div className="space-y-2">
              <Label htmlFor="fullName" className="text-sm font-medium">
                Receiver Full Name *
              </Label>
              <Input
                id="fullName"
                placeholder="John Doe"
                value={formData.fullName}
                onChange={(e) => handleInputChange("fullName", e.target.value)}
                disabled={isPending}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="text-sm font-medium">
                Phone / Mobile Number *
              </Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+91 9876543210"
                value={formData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                disabled={isPending}
                required
              />
            </div>

            {/* Building / Flat / Tower */}
            <div className="space-y-2">
              <Label htmlFor="building" className="text-sm font-medium">
                Flat / House / Building / Tower No. *
              </Label>
              <Input
                id="building"
                placeholder="Flat 402, Block B, Green Heights"
                value={formData.building}
                onChange={(e) => handleInputChange("building", e.target.value)}
                disabled={isPending}
                required
              />
            </div>

            {/* Street / Locality */}
            <div className="space-y-2">
              <Label htmlFor="street" className="text-sm font-medium">
                Street / Area / Locality *
              </Label>
              <Input
                id="street"
                placeholder="MG Road, Sector 15"
                value={formData.street}
                onChange={(e) => handleInputChange("street", e.target.value)}
                disabled={isPending}
                required
              />
            </div>

            {/* Landmark */}
            <div className="space-y-2">
              <Label htmlFor="landmark" className="text-sm font-medium">
                Landmark (Optional)
              </Label>
              <Input
                id="landmark"
                placeholder="Near City Mall / Opposite Metro Station"
                value={formData.landmark}
                onChange={(e) => handleInputChange("landmark", e.target.value)}
                disabled={isPending}
              />
            </div>

            {/* City & State */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="city" className="text-sm font-medium">
                  City *
                </Label>
                <Input
                  id="city"
                  placeholder="Mumbai"
                  value={formData.city}
                  onChange={(e) => handleInputChange("city", e.target.value)}
                  disabled={isPending}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state" className="text-sm font-medium">
                  State *
                </Label>
                <Input
                  id="state"
                  placeholder="Maharashtra"
                  value={formData.state}
                  onChange={(e) => handleInputChange("state", e.target.value)}
                  disabled={isPending}
                  required
                />
              </div>
            </div>

            {/* ZIP & Country */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="zip" className="text-sm font-medium">
                  ZIP / PIN Code *
                </Label>
                <Input
                  id="zip"
                  placeholder="400001"
                  value={formData.zip}
                  onChange={(e) => handleInputChange("zip", e.target.value)}
                  disabled={isPending}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country" className="text-sm font-medium">
                  Country *
                </Label>
                <Input
                  id="country"
                  placeholder="India"
                  value={formData.country}
                  onChange={(e) => handleInputChange("country", e.target.value)}
                  disabled={isPending}
                  required
                />
              </div>
            </div>

            {/* Default Checkbox */}
            <div className="flex items-center space-x-2 pt-2">
              <input
                type="checkbox"
                id="isDefault"
                checked={formData.isDefault}
                onChange={(e) =>
                  handleInputChange("isDefault", e.target.checked)
                }
                disabled={isPending || isFirstAddress}
                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <Label htmlFor="isDefault" className="text-sm cursor-pointer">
                {isFirstAddress
                  ? "This will be your default address"
                  : "Set as default shipping address"}
              </Label>
            </div>
          </div>

          {/* Fixed Footer Buttons */}
          <SheetFooter className="p-4 border-t bg-background">
            <div className="flex gap-2 w-full">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isPending}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending} className="flex-1">
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Address"
                )}
              </Button>
            </div>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}