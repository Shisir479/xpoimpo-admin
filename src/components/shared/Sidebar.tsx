"use client";

import React, { useMemo, useState, ComponentType } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  Tag,
  Shield,
  X,
  Package,
  Hash,
  Palette,
  ChevronDown,
  PlusCircle,
  Settings,
  Store,
  FileSpreadsheet,
  CheckCircle,
  HelpCircle,
  MessageSquare,
  UserCheck,
  Building2,
  FileText,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import { IoColorFill } from "react-icons/io5";

type Role = "admin" | "vendor" | "customer" | "user";

type IconRenderer = ComponentType<{
  className?: string;
  size?: number | string;
}>;

interface AppSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  role?: Role;
  isCollapsed: boolean;
}

function readUserRole(u: unknown): string | undefined {
  if (typeof u !== "object" || u === null) return undefined;
  if (!("role" in u)) return undefined;
  const r = (u as { role?: unknown }).role;
  return typeof r === "string" ? r : undefined;
}

function normalizeRole(value: unknown): Role {
  if (typeof value !== "string") return "user";
  const v = value.toLowerCase();
  if (["admin", "superadmin", "owner", "root"].includes(v)) return "admin";
  if (["vendor", "seller", "merchant", "shop_owner"].includes(v)) return "vendor";
  if (["customer", "client", "buyer"].includes(v)) return "customer";
  return "user";
}

export function AppSidebar({
  isOpen,
  onClose,
  role: roleProp,
  isCollapsed,
}: AppSidebarProps) {
  const currentUser = useAppSelector(selectCurrentUser);
  const derivedRole = normalizeRole(readUserRole(currentUser));
  const role: Role = roleProp ?? derivedRole;

  const pathnameRaw = usePathname();
  const pathname = typeof pathnameRaw === "string" ? pathnameRaw : "/";
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const [openSection, setOpenSection] = useState<string | null>("productManagement");

  const dashboardHref = role === "admin" ? "/admin" : role === "vendor" ? "/vendor" : "/";

  // Clean B2B Navigation Items
  const navigationItems = useMemo(
    () => ({
      // Admin: Product Management
      productManagement: [
        {
          icon: Package as IconRenderer,
          label: "All Products",
          href: "/admin/all-product",
        },
        {
          icon: PlusCircle as IconRenderer,
          label: "Add New Product",
          href: "/admin/add-new-product",
        },
        {
          icon: FileText as IconRenderer,
          label: "Draft Products",
          href: "/admin/draft-products",
        },
        {
          icon: Hash as IconRenderer,
          label: "Categories",
          href: "/admin/category-management",
        },
        {
          icon: Tag as IconRenderer,
          label: "Tags",
          href: "/admin/tag-management",
        },
        {
          icon: Palette as IconRenderer,
          label: "Attributes",
          href: "/admin/product-attributes",
        },
      ],

      // Admin: Vendor Management
      vendorManagement: [
        {
          icon: Store as IconRenderer,
          label: "All Vendors",
          href: "/admin/all-vendors",
        },
        {
          icon: ShieldCheck as IconRenderer,
          label: "Vendor Tier Management",
          href: "/admin/vendor-tiers",
        },
      ],

      // Admin: Buyer & Lead Management
      buyerManagement: [
        {
          icon: Building2 as IconRenderer,
          label: "All Buyers",
          href: "/admin/Customers",
        },
        {
          icon: MessageSquare as IconRenderer,
          label: "Buyer Leads & RFQ",
          href: "/admin/leads",
        },
        {
          icon: FileSpreadsheet as IconRenderer,
          label: "Export Users (Excel/Word)",
          href: "/admin/export-data",
        },
      ],

      // Admin: General & Appearance Settings
      settingManagement: [
        {
          icon: Settings as IconRenderer,
          label: "General Settings",
          href: "/admin/settings/general",
        },
        {
          icon: IoColorFill as IconRenderer,
          label: "Appearance",
          href: "/admin/settings/appearance",
        },
      ],

      // Vendor: Sourcing & Inquiries
      vendorInquiries: [
        {
          icon: MessageSquare as IconRenderer,
          label: "Product Inquiries",
          href: "/vendor", // Links to Vendor Dashboard Live RFQ timeline & inquiries
        },
        {
          icon: Building2 as IconRenderer,
          label: "Buyer Leads",
          href: "/vendor", // Links to Vendor Dashboard Free Buyer Leads section
        },
      ],
    }),
    []
  );

  const renderLink = (href: string, Icon: IconRenderer, label: string) => (
    <Link
      href={href}
      key={`link-${href}-${label}`}
      onClick={() => {
        if (typeof window !== "undefined" && window.innerWidth < 768) onClose();
      }}
      className={cn(
        "flex items-center gap-3 rounded-md text-sm transition-all duration-200 ease-in-out",
        "px-3 py-2.5",
        isActive(href)
          ? "bg-blue-50 text-blue-700 font-medium"
          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
        isCollapsed ? "justify-center px-2" : "pl-4",
        "transform hover:translate-x-1"
      )}
    >
      <Icon
        size={18}
        className={cn(
          "flex-shrink-0",
          isActive(href) ? "text-blue-700" : "text-gray-600",
          "transition-colors duration-200"
        )}
      />
      {!isCollapsed && (
        <span className="truncate transition-opacity duration-200">
          {label}
        </span>
      )}
    </Link>
  );

  const renderCollapsible = (
    Icon: IconRenderer,
    label: string,
    items: ReadonlyArray<{ icon: IconRenderer; label: string; href: string }>,
    sectionKey: string
  ) => {
    const isOpen = openSection === sectionKey;

    return (
      <Collapsible
        key={`collapsible-${sectionKey}`}
        open={isOpen}
        onOpenChange={() => setOpenSection(isOpen ? null : sectionKey)}
        className="transition-all duration-200 ease-in-out"
      >
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-between rounded-md p-0 h-auto font-normal transition-all duration-200 ease-in-out",
              "hover:bg-gray-50 px-3 py-2.5",
              isCollapsed ? "justify-center px-2" : "pl-4",
              "text-gray-600 hover:text-gray-900",
              "group cursor-pointer"
            )}
          >
            <div className="flex items-center gap-3">
              <Icon
                size={18}
                className="flex-shrink-0 transition-colors duration-200"
              />
              {!isCollapsed && (
                <span className="truncate transition-opacity duration-200">
                  {label}
                </span>
              )}
            </div>
            {!isCollapsed && (
              <ChevronDown
                size={16}
                className={cn(
                  "transition-all duration-200",
                  isOpen ? "rotate-180" : "",
                  "text-gray-500",
                  "group-hover:text-blue-600"
                )}
              />
            )}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent
          className={cn(
            "overflow-hidden transition-all duration-300 ease-in-out",
            isCollapsed ? "ml-0" : "ml-2 pl-6 border-l border-gray-200",
            "data-[state=open]:animate-collapsible-down",
            "data-[state=closed]:animate-collapsible-up"
          )}
        >
          <div className="space-y-1 mt-1">
            {items.map((item) => (
              <Link
                key={`${sectionKey}-${item.href}-${item.label}`}
                href={item.href}
                onClick={() => {
                  if (typeof window !== "undefined" && window.innerWidth < 768)
                    onClose();
                }}
                className={cn(
                  "flex items-center gap-3 rounded-md text-sm font-normal transition-all duration-200 ease-in-out",
                  "px-3 py-2 hover:bg-gray-50 w-full",
                  isActive(item.href)
                    ? "bg-blue-50 text-blue-700 font-medium"
                    : "text-gray-600 hover:text-gray-900",
                  isCollapsed ? "justify-center px-2" : "",
                  "transform hover:translate-x-1"
                )}
              >
                <item.icon
                  size={18}
                  className={cn(
                    "flex-shrink-0",
                    isActive(item.href) ? "text-blue-700" : "text-gray-600",
                    "transition-colors duration-200"
                  )}
                />
                {!isCollapsed && (
                  <span className="truncate transition-opacity duration-200">
                    {item.label}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    );
  };

  const renderSection = (
    title: string,
    items: { icon: IconRenderer; label: string; href: string }[]
  ) => (
    <div key={`section-${title}`} className="space-y-1">
      {!isCollapsed && (
        <h3 className="px-4 py-2 text-left uppercase text-xs font-semibold text-gray-400 tracking-wider transition-opacity duration-200">
          {title}
        </h3>
      )}
      <div className="space-y-1">
        {items.map((item) => renderLink(item.href, item.icon, item.label))}
      </div>
    </div>
  );

  return (
    <aside
      className={cn(
        "fixed top-0 left-0 z-50 h-screen bg-white text-black",
        "flex flex-col transition-all duration-300 ease-in-out",
        isOpen ? "translate-x-0" : "-translate-x-full",
        "md:translate-x-0 md:static",
        isCollapsed ? "w-11 md:w-16" : "w-64",
        "overflow-hidden border-r border-gray-100"
      )}
    >
      {/* Brand Logo */}
      <div
        className={cn(
          "flex items-center gap-3 p-4 bg-white h-16 transition-all duration-300 border-b border-gray-100",
          isCollapsed ? "justify-center px-2" : "px-5",
          "shrink-0"
        )}
      >
        <Image
          src="https://res.cloudinary.com/duqlhfshv/image/upload/v1789624331/9egz4zxb41-1789409574889-chatgpt-image-sep-15-2026-120009-am-png_yfigeu.webp"
          alt="Logo"
          width={40}
          height={40}
          className="flex-shrink-0 rounded transition-transform duration-300 hover:scale-105"
        />
        {!isCollapsed && (
          <div className="flex flex-col">
            <span className="text-base font-black tracking-tight text-gray-900">
              RongMaya
            </span>
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#eb1c24]">
              {role === "vendor" ? "Supplier Portal" : "B2B Marketplace"}
            </span>
          </div>
        )}
      </div>

      {/* Mobile Drawer Close */}
      {!isCollapsed && (
        <div className="flex items-center justify-between p-3 md:hidden border-b">
          <h2 className="text-sm font-bold text-gray-700">Menu</h2>
          <button
            onClick={onClose}
            className="p-1 rounded-md hover:bg-gray-100 transition-colors"
          >
            <X className="h-5 w-5 text-gray-400" />
          </button>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 p-2 overflow-y-auto space-y-4 transition-all duration-300 scrollbar-thin scrollbar-thumb-gray-200">
        {/* Main Dashboard */}
        <div key="main-section">
          {!isCollapsed && (
            <h3 className="px-4 py-2 text-left uppercase text-xs font-semibold text-gray-400 tracking-wider">
              MAIN
            </h3>
          )}
          {renderLink(dashboardHref, LayoutDashboard, "Dashboard")}
        </div>

        {/* ═══════════════════════════════════════════════════════════════
            VENDOR SIDEBAR (ISOLATED B2B MERCHANT CONTROL)
        ═══════════════════════════════════════════════════════════════ */}
        {role === "vendor" && (
          <div key="vendor-section" className="space-y-4">
            <div className="space-y-1">
              {!isCollapsed && (
                <h3 className="px-4 py-2 text-left uppercase text-xs font-semibold text-gray-400 tracking-wider">
                  MERCHANT CATALOG
                </h3>
              )}
              {renderLink("/vendor/my-products", Package, "My Products")}
              {renderLink("/vendor/add-product", PlusCircle, "Add Product")}
              {renderLink("/vendor/vendor-shop", Store, "Shop Profile & Settings")}
            </div>

            <div className="space-y-1">
              {!isCollapsed && (
                <h3 className="px-4 py-2 text-left uppercase text-xs font-semibold text-gray-400 tracking-wider">
                  INQUIRIES & SOURCING
                </h3>
              )}
              {renderLink("/vendor", MessageSquare, "Product Inquiries")}
              {renderLink("/vendor", Building2, "Buyer Inquiries")}
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            ADMIN SIDEBAR (B2B PLATFORM MANAGEMENT)
        ═══════════════════════════════════════════════════════════════ */}
        {role === "admin" && (
          <>
            {/* 1. Product Management */}
            <div key="product-management" className="space-y-1">
              {!isCollapsed && (
                <h3 className="px-4 py-2 text-left uppercase text-xs font-semibold text-gray-400 tracking-wider">
                  PRODUCT MANAGEMENT
                </h3>
              )}
              {renderCollapsible(
                Package,
                "Products",
                navigationItems.productManagement,
                "productManagement"
              )}
            </div>

            {/* 2. Vendor Management */}
            <div key="vendor-management" className="space-y-1">
              {!isCollapsed && (
                <h3 className="px-4 py-2 text-left uppercase text-xs font-semibold text-gray-400 tracking-wider">
                  VENDOR MANAGEMENT
                </h3>
              )}
              {renderCollapsible(
                Store,
                "Vendor Management",
                navigationItems.vendorManagement,
                "vendorManagement"
              )}
            </div>

            {/* 3. Buyer & Lead Management */}
            <div key="buyer-management" className="space-y-1">
              {!isCollapsed && (
                <h3 className="px-4 py-2 text-left uppercase text-xs font-semibold text-gray-400 tracking-wider">
                  BUYER MANAGEMENT
                </h3>
              )}
              {renderCollapsible(
                Building2,
                "Buyer & Inquiries",
                navigationItems.buyerManagement,
                "buyerManagement"
              )}
            </div>

            {/* 4. Settings */}
            <div key="setting-management" className="space-y-1">
              {renderSection("SETTINGS", navigationItems.settingManagement)}
            </div>

            {/* 5. User Control */}
            <div key="user-control-section" className="space-y-1">
              {!isCollapsed && (
                <h3 className="px-4 py-2 text-left uppercase text-xs font-semibold text-gray-400 tracking-wider">
                  USER CONTROL
                </h3>
              )}
              {renderLink("/admin/all-users", Users, "All Users")}
            </div>
          </>
        )}
      </nav>
    </aside>
  );
}

export default AppSidebar;
