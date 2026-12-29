import { useState } from "react";
import Link from "next/link";
import FormField, { inputClass } from "./FormField";
import {
  ChevronDown,
  ChevronRight,
  Clock,
  MapPin,
  Search,
  Workflow,
} from "lucide-react";

function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function PersonalDetails({
  data,
  errors = {},
  onChange,
  existingCustomer,
  customerSearchResults = [],
  onSelectCustomer,
  isSearchingCustomer,
  onEmailSearch,
  onQuerySearch,
}) {
  const [customerQuery, setCustomerQuery] = useState("");
  const set = (field) => (e) => onChange({ ...data, [field]: e.target.value });

  return (
    <div className="space-y-6">
      {/* Loan Details */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-text-dark mb-4">Loan Details</h3>
        <div className="bg-[#f8f9fa] rounded-2xl border border-gray-100 p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <FormField label="Loan Amount Looking to Borrow (AUD)" required error={errors.loanAmount}>
              <input
                className={`${inputClass} ${errors.loanAmount ? "border-red-500" : ""}`}
                value={data.loanAmount}
                onChange={set("loanAmount")}
                placeholder="$ 650,000"
              />
            </FormField>
            <FormField label="Type of Home Loan" required error={errors.loanType}>
              <div className="relative">
                <select
                  className={`${inputClass} appearance-none pr-10 ${errors.loanType ? "border-red-500" : ""}`}
                  value={data.loanType}
                  onChange={set("loanType")}
                >
                  <option value="" disabled>Select</option>
                  <option value="ownerOccupier">Owner Occupier</option>
                  <option value="investment">Investment</option>
                </select>
                <ChevronDown className="w-4 h-4 text-text-dark absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </FormField>
            <FormField label="Citizenship Status in Australia" required error={errors.citizenshipStatus}>
              <div className="relative">
                <select
                  className={`${inputClass} appearance-none pr-10 ${errors.citizenshipStatus ? "border-red-500" : ""}`}
                  value={data.citizenshipStatus}
                  onChange={set("citizenshipStatus")}
                >
                
                  <option value="" disabled>Select</option>
                  <option value="citizen">Citizen</option>
                  <option value="permanentResident">Permanent Resident</option>
                  <option value="temporaryResident">Temporary Resident</option>
                  <option value="foreignNational">Foreign National</option>
                </select>
                <ChevronDown className="w-4 h-4 text-text-dark absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </FormField>
            <FormField label="Who is Applying?" required error={errors.applyingAs}>
              <div className="relative">
                <select
                  className={`${inputClass} appearance-none pr-10 ${errors.applyingAs ? "border-red-500" : ""}`}
                  value={data.applyingAs}
                  onChange={set("applyingAs")}
                >
                  <option value="" disabled>Select</option>
                  <option value="myself">Customer for himself</option>
                  <option value="joint">Joint Application</option>
                  <option value="company">Company</option>
                  <option value="trust">Trust</option>
                </select>
                <ChevronDown className="w-4 h-4 text-text-dark absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </FormField>
          </div>
        </div>
      </div>

      {/* Personal Information */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-text-dark">
            Personal Information
          </h3>

          <div className="relative w-full sm:w-72">
            <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3.5 py-2 w-full">
              <Search className="w-4 h-4 text-text-primary shrink-0" />
              <input
                type="text"
                value={customerQuery}
                onChange={(e) => {
                  setCustomerQuery(e.target.value);
                  onQuerySearch?.(e.target.value);
                }}
                placeholder="Search by customer name..."
                className="w-full text-sm text-text-dark placeholder:text-text-primary outline-none"
              />
            </div>
            {Array.isArray(customerSearchResults) &&
              customerSearchResults.length > 0 && (
                <div className="absolute right-0 left-0 mt-1.5 z-20 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto divide-y divide-gray-100">
                  {customerSearchResults.map((c) => (
                    <button
                      key={c.publicId || c.id}
                      type="button"
                      onClick={() => {
                        onSelectCustomer?.(c);
                        setCustomerQuery(c.fullName || "");
                      }}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-[#f8faff] transition-colors cursor-pointer"
                    >
                      <p className="text-sm font-semibold text-text-dark truncate">
                        {c.fullName}
                      </p>
                      <p className="text-xs text-text-primary truncate">
                        {c.email}
                        {c.phone ? ` · ${c.phone}` : ""}
                      </p>
                    </button>
                  ))}
                </div>
              )}
          </div>
        </div>

        <div className="bg-[#f8f9fa] rounded-2xl border border-gray-100 p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <FormField label="Full Name" required error={errors.fullName}>
              <input
                className={`${inputClass} ${errors.fullName ? "border-red-500" : ""}`}
                value={data.fullName}
                onChange={set("fullName")}
                placeholder="Sarah Jhonson"
              />
            </FormField>
            <FormField label="Email Address" required error={errors.email}>
              <input
                type="email"
                className={`${inputClass} ${errors.email ? "border-red-500" : ""}`}
                value={data.email}
                onChange={(e) => {
                  const val = e.target.value;
                  onChange({ ...data, email: val });
                  onEmailSearch?.(val);
                }}
                placeholder="Sarah.johnson@gmail.com"
              />
            </FormField>
            <FormField label="Phone Number" required error={errors.phone}>
              <div className={`flex items-center gap-2 bg-white border ${errors.phone ? "border-red-500" : "border-gray-200"} rounded-xl px-3`}>
                <span className="text-lg">🇦🇺</span>
                <input
                  className="w-full py-3 outline-none text-text-dark placeholder:text-text-primary"
                  value={data.phone}
                  onChange={set("phone")}
                  placeholder="+61 412 345 678"
                />
              </div>
            </FormField>
            <FormField label="Date of Birth" required error={errors.dob}>
              <input
                type="date"
                className={`${inputClass} ${errors.dob ? "border-red-500" : ""}`}
                value={data.dob}
                onChange={set("dob")}
              />
            </FormField>
          </div>

          {isSearchingCustomer && (
            <p className="text-xs text-text-primary">
              Checking existing customer...
            </p>
          )}

          {existingCustomer && (
            <div className="bg-white border border-[#c7d2fe] rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#e4e5fc] text-primary font-bold text-sm flex items-center justify-center shrink-0">
                    {getInitials(existingCustomer.fullName)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-primary text-sm sm:text-base">
                        {existingCustomer.fullName}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#4f6bf5] text-white text-[11px] font-semibold">
                        Existing Customer
                      </span>
                    </div>
                    <p className="text-xs text-text-primary mt-0.5">
                      {existingCustomer.email}
                      {existingCustomer.phone
                        ? ` · ${existingCustomer.phone}`
                        : ""}
                    </p>
                  </div>
                </div>

                <Link
                  href="/dashboard/scenarios"
                  className="px-4 py-2 rounded-xl border border-[#c7d2fe] bg-white hover:bg-[#f8faff] text-primary text-xs font-semibold transition-colors self-start sm:self-auto"
                >
                  See All Scenarios
                </Link>
              </div>

              <div className="pt-3 border-t border-gray-100 space-y-2.5">
                <p className="text-xs font-medium text-text-primary flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    Previous Scenario(
                    {existingCustomer.previousScenariosCount ??
                      existingCustomer.previousScenarios?.length ??
                      0}
                    )
                  </span>
                </p>

                {Array.isArray(existingCustomer.previousScenarios) &&
                  existingCustomer.previousScenarios.length > 0 && (
                    <div className="space-y-2">
                      {existingCustomer.previousScenarios.map((scn, idx) => (
                        <div
                          key={scn.id || idx}
                          className="flex flex-wrap items-center justify-between gap-3 bg-[#f8f9fa] rounded-xl px-4 py-2.5 text-xs"
                        >
                          <div className="flex items-center gap-2.5 font-bold text-text-dark">
                            <Workflow className="w-4 h-4 text-primary" />
                            <span>{scn.scenarioCode || `SCN ${scn.id}`}</span>
                          </div>
                          <span className="text-text-dark font-medium">
                            {scn.loanCategory?.name || scn.loanType || "Home Loan"}
                          </span>
                          <span className="font-semibold text-text-dark">
                            {scn.loanAmount
                              ? `AUD ${Number(scn.loanAmount).toLocaleString()}`
                              : "—"}
                          </span>
                          <span className="font-semibold text-text-dark">
                            {scn.lender?.name || scn.lenderName || "—"}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#818cf8] text-white font-semibold">
                            {scn.status || "In Progress"}
                          </span>
                          <ChevronRight className="w-4 h-4 text-text-primary" />
                        </div>
                      ))}
                    </div>
                  )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Current Address */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-text-dark mb-4">
          Current Address
        </h3>
        <div className="bg-[#f8f9fa] rounded-2xl border border-gray-100 p-5 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            <div className="lg:col-span-3">
              <FormField label="Search & Select Your Current Address" required error={errors.currentAddress}>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-text-primary absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    className={`${inputClass} pl-10 ${errors.currentAddress ? "border-red-500" : ""}`}
                    value={data.currentAddress}
                    onChange={set("currentAddress")}
                    placeholder="Sydnee, NSW Australia"
                  />
                </div>
              </FormField>
            </div>
            <FormField label="Status of Current Address" required error={errors.currentAddressStatus}>
              <div className="relative">
                <select
                  className={`${inputClass} appearance-none pr-10 ${errors.currentAddressStatus ? "border-red-500" : ""}`}
                  value={data.currentAddressStatus}
                  onChange={set("currentAddressStatus")}
                >
                  <option value="" disabled>Select</option>
                  <option value="renting">Renting</option>
                  <option value="ownOutright">Own Outright</option>
                  <option value="mortgaged">Mortgaged</option>
                  <option value="livingWithParents">Living with Parents</option>
                  <option value="other">Other</option>
                </select>
                <ChevronDown className="w-4 h-4 text-text-dark absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </FormField>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <FormField
              label="Agency / Landlord Name"
              required={data.currentAddressStatus === "renting"}
              error={errors.currentLandlord}
            >
              <input
                className={`${inputClass} ${errors.currentLandlord ? "border-red-500" : ""}`}
                value={data.currentLandlord}
                onChange={set("currentLandlord")}
                placeholder="Michel Beck"
              />
            </FormField>
            <FormField
              label="Monthly Rent"
              required={data.currentAddressStatus === "renting"}
              error={errors.currentRent}
            >
              <input
                className={`${inputClass} ${errors.currentRent ? "border-red-500" : ""}`}
                value={data.currentRent}
                onChange={set("currentRent")}
                placeholder="$ 1200"
              />
            </FormField>
            <FormField label="Starting Date of Living on Current Address" required error={errors.currentLivingDate}>
              <input
                type="date"
                className={`${inputClass} ${errors.currentLivingDate ? "border-red-500" : ""}`}
                value={data.currentLivingDate}
                onChange={set("currentLivingDate")}
              />
            </FormField>
          </div>
        </div>
      </div>

      {/* Previous Address */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-text-dark mb-4">
          Previous Address
        </h3>
        <div className="bg-[#f8f9fa] rounded-2xl border border-gray-100 p-5 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            <div className="lg:col-span-3">
              <FormField label="Search & Select Your Previous Address" error={errors.previousAddress}>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-text-primary absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    className={`${inputClass} pl-10 ${errors.previousAddress ? "border-red-500" : ""}`}
                    value={data.previousAddress}
                    onChange={set("previousAddress")}
                    placeholder="Sydnee, NSW Australia"
                  />
                </div>
              </FormField>
            </div>
            <FormField label="Status of Previous Address" error={errors.previousAddressStatus}>
              <div className="relative">
                <select
                  className={`${inputClass} appearance-none pr-10 ${errors.previousAddressStatus ? "border-red-500" : ""}`}
                  value={data.previousAddressStatus}
                  onChange={set("previousAddressStatus")}
                >
                  <option value="" disabled>Select</option>
                  <option value="renting">Renting</option>
                  <option value="ownOutright">Own Outright</option>
                  <option value="mortgaged">Mortgaged</option>
                  <option value="livingWithParents">Living with Parents</option>
                  <option value="other">Other</option>
                </select>
                <ChevronDown className="w-4 h-4 text-text-dark absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </FormField>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <FormField
              label="Agency / Landlord Name"
              required={data.previousAddressStatus === "renting"}
              error={errors.previousLandlord}
            >
              <input
                className={`${inputClass} ${errors.previousLandlord ? "border-red-500" : ""}`}
                value={data.previousLandlord}
                onChange={set("previousLandlord")}
                placeholder="Michel Beck"
              />
            </FormField>
            <FormField
              label="Monthly Rent"
              required={data.previousAddressStatus === "renting"}
              error={errors.previousRent}
            >
              <input
                className={`${inputClass} ${errors.previousRent ? "border-red-500" : ""}`}
                value={data.previousRent}
                onChange={set("previousRent")}
                placeholder="$ 1200"
              />
            </FormField>
            <FormField label="Starting Date of Living on Previous Address" error={errors.previousLivingDate}>
              <input
                type="date"
                className={`${inputClass} ${errors.previousLivingDate ? "border-red-500" : ""}`}
                value={data.previousLivingDate}
                onChange={set("previousLivingDate")}
              />
            </FormField>
          </div>
        </div>
      </div>

      {/* Marital Status */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-text-dark mb-4">
          Marital Status
        </h3>
        <div className="bg-[#f8f9fa] rounded-2xl border border-gray-100 p-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <FormField label="Select Your Marital Status" required error={errors.maritalStatus}>
              <div className="relative">
                <select
                  className={`${inputClass} appearance-none pr-10 ${errors.maritalStatus ? "border-red-500" : ""}`}
                  value={data.maritalStatus}
                  onChange={set("maritalStatus")}
                >
                  <option value="" disabled>Select</option>
                  <option value="single">Single</option>
                  <option value="married">Married</option>
                  <option value="deFacto">De Facto</option>
                  <option value="divorced">Divorced</option>
                  <option value="separated">Separated</option>
                  <option value="widowed">Widowed</option>
                </select>
                <ChevronDown className="w-4 h-4 text-text-dark absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </FormField>
            <FormField label="How Many Dependents" required error={errors.dependents}>
              <div className="relative">
                <select
                  className={`${inputClass} appearance-none pr-10 ${errors.dependents ? "border-red-500" : ""}`}
                  value={data.dependents}
                  onChange={set("dependents")}
                >
                  <option value="" disabled>Select</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4+</option>
                </select>
                <ChevronDown className="w-4 h-4 text-text-dark absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </FormField>
          </div>
        </div>
      </div>

      {/* Provide Accountant Details */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-text-dark mb-4">
          Provide Accountant Details
        </h3>
        <div className="bg-[#f8f9fa] rounded-2xl border border-gray-100 p-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <FormField label="Full Name of Accountant">
              <input
                className={inputClass}
                value={data.accountantName}
                onChange={set("accountantName")}
                placeholder="Jhon Cooper"
              />
            </FormField>
            <FormField label="Contact Number">
              <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3">
                <span className="text-lg">🇦🇺</span>
                <input
                  className="w-full py-3 outline-none text-text-dark placeholder:text-text-primary"
                  value={data.accountantPhone}
                  onChange={set("accountantPhone")}
                  placeholder="+61 412 345 678"
                />
              </div>
            </FormField>
            <FormField label="Email Address">
              <input
                type="email"
                className={inputClass}
                value={data.accountantEmail}
                onChange={set("accountantEmail")}
                placeholder="john.cooper@gmail.com"
              />
            </FormField>
          </div>
        </div>
      </div>
    </div>
  );
}
