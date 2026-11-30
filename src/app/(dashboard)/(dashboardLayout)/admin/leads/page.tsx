"use client";

import React, { useState, useEffect } from "react";
import { Download, Plus, Users, Award, FileText, CheckCircle } from "lucide-react";

export default function LeadManagementPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Garments");
  const [tierAccess, setTierAccess] = useState<string[]>(["platinum"]);
  const [isCreating, setIsCreating] = useState(false);

  // Mock list initially or fetch from backend
  useEffect(() => {
    // Lead bundles
    setLeads([
      {
        _id: "lead_1",
        title: "Garments Bulk Wholesalers - Dhaka Division",
        category: "Garments",
        buyersCount: 24,
        tierAccess: ["platinum"],
        createdAt: new Date().toLocaleDateString(),
      },
      {
        _id: "lead_2",
        title: "Textile & Fabrics Importers List - Q4",
        category: "Textile",
        buyersCount: 15,
        tierAccess: ["platinum", "gold"],
        createdAt: new Date().toLocaleDateString(),
      },
      {
        _id: "lead_3",
        title: "Leather Goods B2B Inquiries Collection",
        category: "Leather",
        buyersCount: 10,
        tierAccess: ["platinum", "gold", "silver"],
        createdAt: new Date().toLocaleDateString(),
      },
    ]);
  }, []);

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    const newLead = {
      _id: `lead_${Date.now()}`,
      title,
      category,
      buyersCount: Math.floor(Math.random() * 20) + 5,
      tierAccess,
      createdAt: new Date().toLocaleDateString(),
    };
    setLeads([newLead, ...leads]);
    setTitle("");
    setIsCreating(false);
  };

  const handlePrintPDF = (lead: any) => {
    // Generate browser print-to-PDF format for buyers lead
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>${lead.title} - B2B Lead Delivery</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 30px; color: #333; }
            .header { border-bottom: 2px solid #2563eb; padding-bottom: 12px; margin-bottom: 20px; }
            .title { font-size: 22px; font-weight: bold; color: #1e3a8a; }
            .meta { color: #666; font-size: 13px; margin-top: 5px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 10px; text-align: left; font-size: 13px; }
            th { background: #f1f5f9; color: #1e293b; }
            .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #94a3b8; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="title">B2B Marketplace - Verified Buyer Leads Sheet</div>
            <div class="meta">Bundle: ${lead.title} | Category: ${lead.category} | Generated: ${new Date().toLocaleDateString()}</div>
          </div>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Company / Buyer Name</th>
                <th>Category</th>
                <th>Contact Info</th>
                <th>Requirement Spec</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>1</td>
                <td>Apex Trade International</td>
                <td>${lead.category}</td>
                <td>+880 1711-XXXXXX | buyer1@apextrade.com</td>
                <td>Bulk export requirement - MOQ 1000 pcs</td>
              </tr>
              <tr>
                <td>2</td>
                <td>Metro Wholesale Hub</td>
                <td>${lead.category}</td>
                <td>+880 1822-XXXXXX | info@metrowholesale.bd</td>
                <td>Weekly delivery contract inquiry</td>
              </tr>
              <tr>
                <td>3</td>
                <td>Global Sourcing Alliance</td>
                <td>${lead.category}</td>
                <td>+880 1933-XXXXXX | sourcing@globalbd.com</td>
                <td>Looking for verified direct manufacturers</td>
              </tr>
            </tbody>
          </table>
          <div class="footer">
            Confidential B2B Lead Document &copy; ${new Date().getFullYear()} RongMaya Global Marketplace
          </div>
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">B2B Lead Management & Delivery</h1>
          <p className="text-sm text-gray-500">
            Create verified buyer lead packages and deliver PDF sheets to subscribed merchants.
          </p>
        </div>
        <button
          onClick={() => setIsCreating(!isCreating)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm transition"
        >
          <Plus size={18} />
          Create New Lead Package
        </button>
      </div>

      {/* Tier summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border rounded-xl p-5 shadow-sm border-l-4 border-l-gray-400">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Silver Tier</span>
            <Award className="text-gray-400" size={24} />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">10 Products</p>
          <p className="text-xs text-gray-500 mt-1">Lead Access: Basic / None</p>
        </div>
        <div className="bg-white border rounded-xl p-5 shadow-sm border-l-4 border-l-amber-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-600">Gold Tier</span>
            <Award className="text-amber-500" size={24} />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">30 Products</p>
          <p className="text-xs text-gray-500 mt-1">Lead Access: Standard Leads (Monthly)</p>
        </div>
        <div className="bg-white border rounded-xl p-5 shadow-sm border-l-4 border-l-purple-600">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-purple-600">Platinum Tier</span>
            <Award className="text-purple-600" size={24} />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">100 Products</p>
          <p className="text-xs text-gray-500 mt-1">Lead Access: Full Instant PDF Leads + Timeline</p>
        </div>
      </div>

      {isCreating && (
        <form onSubmit={handleCreateLead} className="bg-white p-6 rounded-xl border shadow-sm space-y-4">
          <h2 className="text-lg font-semibold text-gray-800">Generate Lead Bundle from Buyers</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Lead Package Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Verified RMG Wholesalers November"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Target Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Garments">Garments & Apparel</option>
                <option value="Textile">Textile & Yarns</option>
                <option value="Leather">Leather & Footwear</option>
                <option value="Electronics">Electronics & Hardware</option>
                <option value="Agriculture">Agro & Food Processing</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Allowed Merchant Tiers</label>
            <div className="flex gap-4">
              {["platinum", "gold", "silver"].map((t) => (
                <label key={t} className="flex items-center gap-2 text-sm cursor-pointer capitalize">
                  <input
                    type="checkbox"
                    checked={tierAccess.includes(t)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setTierAccess([...tierAccess, t]);
                      } else {
                        setTierAccess(tierAccess.filter((x) => x !== t));
                      }
                    }}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  {t} Merchants
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="px-4 py-2 border rounded-lg text-sm text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
            >
              Generate Bundle
            </button>
          </div>
        </form>
      )}

      {/* Leads Table */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="p-4 border-b bg-gray-50 font-semibold text-gray-800 flex items-center justify-between">
          <span>Active Lead Packages ({leads.length})</span>
        </div>
        <div className="divide-y">
          {leads.map((lead) => (
            <div key={lead._id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50 transition">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <FileText className="text-blue-600" size={18} />
                  <span className="font-semibold text-gray-900">{lead.title}</span>
                  <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full">
                    {lead.category}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    <Users size={14} /> {lead.buyersCount} Verified Buyers Included
                  </span>
                  <span>•</span>
                  <span>Created: {lead.createdAt}</span>
                  <span>•</span>
                  <span className="capitalize">
                    Access: {lead.tierAccess.join(", ")}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePrintPDF(lead)}
                  className="flex items-center gap-1.5 text-xs font-medium px-3.5 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition shadow-sm"
                >
                  <Download size={14} />
                  Download / Print PDF
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
