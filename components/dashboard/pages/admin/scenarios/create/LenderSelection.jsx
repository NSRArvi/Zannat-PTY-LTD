"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  FileText,
  Info,
  RotateCcw,
  Search,
} from "lucide-react";
import { getScenarioLenders } from "@/lib/api/loanScenarios";

function getLenderBadge(name = "") {
  const upper = name.toUpperCase();
  if (upper.includes("ANZ")) {
    return { bg: "bg-[#004165] text-white", initials: "ANZ" };
  }
  if (upper.includes("NAB")) {
    return { bg: "bg-black text-white", initials: "N" };
  }
  if (upper.includes("WESTPAC")) {
    return { bg: "bg-[#da1710] text-white", initials: "W" };
  }
  return {
    bg: "bg-[#4f6bf5] text-white",
    initials: name.slice(0, 2).toUpperCase() || "LN",
  };
}

function getProductKey(p) {
  return String(
    p?.publicId || p?.loanCategory?.publicId || p?.loanCategoryId || p?.id || ""
  );
}

function matchesProduct(p, targetId) {
  if (!p || targetId === undefined || targetId === null || targetId === "") {
    return false;
  }
  const target = String(targetId);
  return [
    p.publicId,
    p.id,
    p.loanCategoryId,
    p.loanCategory?.publicId,
    p.loanCategory?.id,
  ]
    .filter((v) => v !== undefined && v !== null && v !== "")
    .some((v) => String(v) === target);
}

function matchesLender(lender, targetId) {
  if (!lender || targetId === undefined || targetId === null || targetId === "") {
    return false;
  }
  const target = String(targetId);
  return (
    String(lender.id) === target ||
    (lender.publicId !== undefined && String(lender.publicId) === target)
  );
}

export default function LenderSelection({
  selectedLenderId,
  selectedProductId,
  selectedCategoryId,
  onSelect,
}) {
  const [lenders, setLenders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [lenderFilter, setLenderFilter] = useState("All Lenders");
  const [productFilter, setProductFilter] = useState("All Products");
  const [chosenProducts, setChosenProducts] = useState({});
  const hydratedSelectionRef = useRef(false);
  const selectionPropsRef = useRef({
    selectedLenderId,
    selectedProductId,
    selectedCategoryId,
    onSelect,
  });

  useEffect(() => {
    selectionPropsRef.current = {
      selectedLenderId,
      selectedProductId,
      selectedCategoryId,
      onSelect,
    };
  }, [selectedLenderId, selectedProductId, selectedCategoryId, onSelect]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setIsLoading(true);
      try {
        const res = await getScenarioLenders(
          selectedCategoryId ? { loanCategoryId: selectedCategoryId } : {}
        );
        if (cancelled) return;
        const list = Array.isArray(res?.data)
          ? res.data
          : res?.data?.lenders || res?.data?.items || [];
        setLenders(list);

        const {
          selectedLenderId: targetLenderId,
          selectedProductId: targetProductId,
          selectedCategoryId: targetCategoryId,
          onSelect: notifySelect,
        } = selectionPropsRef.current;

        if (!hydratedSelectionRef.current && targetLenderId && list.length > 0) {
          const matchedLender = list.find((l) => matchesLender(l, targetLenderId));
          if (matchedLender) {
            const products =
              matchedLender.products || matchedLender.loanCategories || [];
            const matchedProduct =
              products.find((p) =>
                matchesProduct(p, targetProductId || targetCategoryId)
              ) ||
              products[0] ||
              null;
            if (matchedProduct) {
              const pKey = getProductKey(matchedProduct);
              setChosenProducts((prev) => ({
                ...prev,
                [matchedLender.id]: pKey,
              }));
              hydratedSelectionRef.current = true;
              notifySelect?.({
                lender: matchedLender,
                product: matchedProduct,
                loanCategoryId: pKey,
              });
            }
          }
        }
      } catch {
        if (!cancelled) setLenders([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedCategoryId]);

  const allProductNames = useMemo(() => {
    const set = new Set();
    lenders.forEach((l) => {
      const products = l.products || l.loanCategories || [];
      products.forEach((p) => {
        const name = p.loanCategory?.name || p.name || p.title;
        if (name) set.add(name);
      });
    });
    return Array.from(set);
  }, [lenders]);

  const filteredLenders = useMemo(() => {
    return lenders.filter((l) => {
      if (
        search.trim() &&
        !(l.name || "").toLowerCase().includes(search.trim().toLowerCase())
      ) {
        return false;
      }
      if (lenderFilter !== "All Lenders" && l.name !== lenderFilter) {
        return false;
      }
      if (productFilter !== "All Products") {
        const products = l.products || l.loanCategories || [];
        const hasProd = products.some(
          (p) => (p.loanCategory?.name || p.name || p.title) === productFilter
        );
        if (!hasProd) return false;
      }
      return true;
    });
  }, [lenders, search, lenderFilter, productFilter]);

  const handleClearFilters = () => {
    setSearch("");
    setLenderFilter("All Lenders");
    setProductFilter("All Products");
  };

  return (
    <div className="space-y-6">
      {/* Filters Row */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        <div className="flex items-center gap-2 flex-1 bg-white border border-gray-200 rounded-xl px-4 py-3">
          <Search className="w-4 h-4 text-text-primary shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by lender name..."
            className="w-full text-sm text-text-dark placeholder:text-text-primary outline-none"
          />
        </div>

        <div className="relative">
          <select
            value={lenderFilter}
            onChange={(e) => setLenderFilter(e.target.value)}
            className="appearance-none bg-white border border-gray-200 rounded-xl pl-4 pr-10 py-3 text-sm font-medium text-text-dark outline-none cursor-pointer w-full lg:w-44"
          >
            <option>All Lenders</option>
            {lenders.map((l) => (
              <option key={l.id} value={l.name}>
                {l.name}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-text-dark absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        <div className="relative">
          <select
            value={productFilter}
            onChange={(e) => setProductFilter(e.target.value)}
            className="appearance-none bg-white border border-gray-200 rounded-xl pl-4 pr-10 py-3 text-sm font-medium text-text-dark outline-none cursor-pointer w-full lg:w-44"
          >
            <option>All Products</option>
            {allProductNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-text-dark absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        <button
          type="button"
          onClick={handleClearFilters}
          className="inline-flex items-center justify-center gap-2 bg-[#f0f1f3] hover:bg-gray-200 px-4 py-3 rounded-xl text-sm font-semibold text-text-dark whitespace-nowrap transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Clear Filters</span>
        </button>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-gray-100 overflow-x-auto bg-white">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="bg-[#f8f9fa] text-text-primary text-xs font-semibold">
              <th className="px-5 py-4 w-1/3">Lender</th>
              <th className="px-4 py-4 w-1/3">Select Product</th>
              <th className="px-5 py-4 text-right w-1/3">Action</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td
                  colSpan={3}
                  className="px-6 py-12 text-center text-sm text-text-primary"
                >
                  Loading lenders...
                </td>
              </tr>
            ) : filteredLenders.length === 0 ? (
              <tr>
                <td
                  colSpan={3}
                  className="px-6 py-12 text-center text-sm text-text-primary"
                >
                  No lenders found.
                </td>
              </tr>
            ) : (
              filteredLenders.map((lender) => {
                const products = lender.products || lender.loanCategories || [];
                const isSelectedLender = matchesLender(lender, selectedLenderId);
                const matchedFromProps = isSelectedLender
                  ? products.find((p) =>
                      matchesProduct(p, selectedProductId || selectedCategoryId)
                    )
                  : null;
                const activeProdId =
                  chosenProducts[lender.id] ??
                  (matchedFromProps ? getProductKey(matchedFromProps) : "") ??
                  "";
                const activeProduct = products.find((p) =>
                  matchesProduct(p, activeProdId)
                );
                const badge = getLenderBadge(lender.name);

                const requirements = Array.isArray(activeProduct?.features)
                  ? activeProduct.features
                  : activeProduct?.eligibilityNote
                  ? activeProduct.eligibilityNote
                      .split(/\n|•/)
                      .map((s) => s.trim())
                      .filter(Boolean)
                  : [
                      "Australian citizen or permanent resident.",
                      "Owner Occupier (or eligible investor).",
                      "Meets minimum income requirement.",
                      "Maximum loan to value ratio 80 percent.",
                    ];

                return (
                  <tr
                    key={lender.id}
                    className="border-t border-gray-100 align-top"
                  >
                    <td colSpan={3} className="p-0">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4">
                        {/* Lender Info */}
                        <div className="flex items-center gap-3 sm:w-1/3">
                          <div
                            className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${badge.bg}`}
                          >
                            {badge.initials}
                          </div>
                          <div>
                            <p className="font-bold text-text-dark text-sm">
                              {lender.name}
                            </p>
                            <p className="text-xs text-text-primary mt-0.5">
                              {products.length} Products Available
                            </p>
                          </div>
                        </div>

                        {/* Select Product */}
                        <div className="sm:w-1/3">
                          <div className="relative">
                            <select
                              value={activeProdId}
                              onChange={(e) => {
                                const val = e.target.value;
                                setChosenProducts((prev) => ({
                                  ...prev,
                                  [lender.id]: val,
                                }));
                                if (val) {
                                  const prod = products.find((p) =>
                                    matchesProduct(p, val)
                                  );
                                  hydratedSelectionRef.current = true;
                                  onSelect({
                                    lender,
                                    product: prod,
                                    loanCategoryId: prod ? getProductKey(prod) : val,
                                  });
                                }
                              }}
                              className="appearance-none w-full bg-white border border-gray-200 rounded-xl pl-4 pr-10 py-2.5 text-sm font-medium text-text-dark outline-none cursor-pointer focus:border-primary"
                            >
                              <option value="">Select Product</option>
                              {products.map((p) => {
                                const pid = getProductKey(p);
                                const pname =
                                  p.loanCategory?.name || p.name || p.title;
                                return (
                                  <option key={pid} value={pid}>
                                    {pname}
                                  </option>
                                );
                              })}
                            </select>
                            <ChevronDown className="w-4 h-4 text-text-dark absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          </div>
                        </div>

                        {/* Action */}
                        <div className="sm:w-1/3 flex sm:justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              const fallbackProd =
                                activeProduct || products[0] || null;
                              if (!fallbackProd) return;
                              const pid = getProductKey(fallbackProd);
                              setChosenProducts((prev) => ({
                                ...prev,
                                [lender.id]: pid,
                              }));
                              hydratedSelectionRef.current = true;
                              onSelect({
                                lender,
                                product: fallbackProd,
                                loanCategoryId: pid,
                              });
                            }}
                            className={`px-6 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                              isSelectedLender
                                ? "bg-[#4f6bf5] text-white"
                                : "border border-[#c7d2fe] bg-white hover:bg-[#f8faff] text-primary"
                            }`}
                          >
                            {isSelectedLender ? "Selected" : "Select"}
                          </button>
                        </div>
                      </div>

                      {/* Eligibility Requirements Panel */}
                      {isSelectedLender && activeProduct && (
                        <div className="mx-5 mb-5 bg-[#f8f9fa] border border-gray-200/70 rounded-2xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                          <div className="lg:col-span-7 space-y-3">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-lg bg-[#eef2ff] text-primary flex items-center justify-center shrink-0">
                                <FileText className="w-4 h-4" />
                              </div>
                              <h4 className="text-sm font-bold text-text-dark">
                                Eligibility Requirements (
                                {activeProduct.loanCategory?.name ||
                                  activeProduct.name ||
                                  "Loan"}
                                )
                              </h4>
                            </div>

                            <ul className="space-y-2 pl-1">
                              {requirements.map((req, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-center gap-2 text-xs sm:text-sm text-text-dark"
                                >
                                  <CheckCircle2 className="w-4 h-4 text-[#22c55e] shrink-0" />
                                  <span>{req}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="lg:col-span-5 bg-white border border-gray-200/70 rounded-xl p-4 flex items-start gap-2.5">
                            <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                            <p className="text-xs text-text-primary leading-relaxed">
                              If the customer meets the above requirements they
                              may be eligible for this product. Final approval
                              is subject to lender&apos;s assessment.
                            </p>
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
