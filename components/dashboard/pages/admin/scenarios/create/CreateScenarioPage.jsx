"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronDown, Info } from "lucide-react";
import Steps from "./Steps";
import PersonalDetails from "./PersonalDetails";
import IncomeAssets from "./IncomeAssets";
import ExpenseLiabilities from "./ExpenseLiabilities";
import NeedsObjective from "./NeedsObjective";
import Documents from "./Documents";
import LenderSelection from "./LenderSelection";
import {
  LeaveWithoutSavingModal,
  ScenarioCreatedSuccess,
  SubmitScenarioModal,
} from "./ScenarioModals";
import { useToast } from "@/components/ui/ToastProvider";
import {
  deleteScenarioDocument,
  findOrCreateScenarioCustomer,
  getPublicLoanCategories,
  getScenarioDraft,
  getScenarioStep,
  saveScenarioDraft,
  saveScenarioStep,
  searchScenarioCustomers,
  submitScenario,
  uploadScenarioDocument,
} from "@/lib/api/loanScenarios";

const INITIAL_PERSONAL_DETAILS = {
  loanAmount: "",
  loanType: "",
  citizenshipStatus: "",
  applyingAs: "",
  fullName: "",
  email: "",
  phone: "",
  dob: "",
  currentAddress: "",
  currentAddressStatus: "",
  currentLandlord: "",
  currentRent: "",
  currentLivingDate: "",
  previousAddress: "",
  previousAddressStatus: "",
  previousLandlord: "",
  previousRent: "",
  previousLivingDate: "",
  maritalStatus: "",
  dependents: "",
  accountantName: "",
  accountantPhone: "",
  accountantEmail: "",
};

const INITIAL_INCOME_ASSETS = {
  employmentStatus: "",
  occupation: "",
  employerName: "",
  employerPhone: "",
  jobStartDate: "",
  incomeAfterTax: "",
  hasOtherIncome: "No",
  otherIncomeSource: "",
  otherOccupation: "",
  otherEmployerName: "",
  otherEmployerPhone: "",
  otherJobStartDate: "",
  realEstateValue: "",
  superannuation: "",
  vehicleValue: "",
  homeContentsValue: "",
};

const INITIAL_EXPENSE_LIABILITIES = {
  monthlyRentShare: "",
  monthlyLivingExpenses: "",
  monthlyUtilityExpenses: "",
  hasCreditCard: "No",
  creditCardProvider: "",
  creditCardLimit: "",
  creditCardOwing: "",
  hasOtherLoan: "No",
  otherLoanAmount: "",
  otherLoanRepayment: "",
};

const INITIAL_NEEDS_OBJECTIVES = {
  anticipateChanges: "No",
  anticipateChangesComment: "",
  financialExperience: "low",
  hasEmergencyFund: "No",
  emergencyFundComment: "",
  hasRepaymentProblems: "No",
  repaymentProblemsComment: "",
  hasUnsatisfiedJudgments: "No",
  unsatisfiedJudgmentsComment: "",
};

const INITIAL_DOCUMENTS = {
  driverLicenseFront: null,
  driverLicenseRear: null,
  medicareOrPassport: null,
  lastPayslip: null,
  secondLastPayslip: null,
};

const isEmptyField = (val) =>
  val === undefined || val === null || String(val).trim() === "";

const toFieldStr = (val) => {
  if (val === undefined || val === null) return "";
  return String(val);
};

const toDateInput = (val) => {
  if (!val) return "";
  const str = String(val);
  return str.length >= 10 ? str.slice(0, 10) : str;
};

const toYesNo = (val, fallback = "No") => {
  if (val === true || val === "true" || val === "1" || val === "Yes" || val === "yes") {
    return "Yes";
  }
  if (val === false || val === "false" || val === "0" || val === "No" || val === "no") {
    return "No";
  }
  return fallback;
};

const toNum = (v) => {
  if (v === "" || v === null || v === undefined) return 0;
  const n = Number(String(v).replace(/[^0-9.-]/g, ""));
  return Number.isNaN(n) ? 0 : n;
};

const toCleanNumericStr = (val) => {
  if (val === undefined || val === null || val === "") return "";
  const n = Number(String(val).replace(/[^0-9.-]/g, ""));
  return Number.isNaN(n) ? String(val) : String(n);
};

const mapPersonalDetailsFromApi = (step1OrPd, customerOverride = null, rawDraftData = null) => {
  if (!step1OrPd && !customerOverride && !rawDraftData) return null;
  const pd =
    step1OrPd?.personalDetails && typeof step1OrPd.personalDetails === "object"
      ? step1OrPd.personalDetails
      : step1OrPd && typeof step1OrPd === "object"
      ? step1OrPd
      : {};
  const cust =
    customerOverride ||
    step1OrPd?.customer ||
    rawDraftData?.customer ||
    {};

  const rawDependents =
    pd.dependentsCount !== undefined
      ? pd.dependentsCount
      : pd.dependents !== undefined
      ? pd.dependents
      : undefined;
  const dependents =
    rawDependents === undefined || rawDependents === null || rawDependents === ""
      ? ""
      : Number(rawDependents) >= 4
      ? "4"
      : String(rawDependents);

  return {
    loanAmount: toFieldStr(pd.loanAmount),
    loanType: toFieldStr(pd.typeOfHomeLoan ?? pd.loanType),
    citizenshipStatus: toFieldStr(pd.citizenshipStatus),
    applyingAs: toFieldStr(pd.whoIsApplying ?? pd.applyingAs),
    fullName: toFieldStr(cust.fullName ?? pd.fullName ?? rawDraftData?.fullName),
    email: toFieldStr(cust.email ?? pd.email ?? rawDraftData?.email ?? rawDraftData?.customerEmail),
    phone: toFieldStr(cust.phone ?? pd.phone ?? rawDraftData?.phone),
    dob: toDateInput(cust.dob ?? pd.dob ?? rawDraftData?.dob),
    currentAddress: toFieldStr(pd.currentAddress),
    currentAddressStatus: toFieldStr(pd.currentAddressStatus),
    currentLandlord: toFieldStr(pd.landlordName ?? pd.currentLandlord),
    currentRent: toFieldStr(pd.monthlyRent ?? pd.currentRent),
    currentLivingDate: toDateInput(pd.currentAddressStartDate ?? pd.currentLivingDate),
    previousAddress: toFieldStr(pd.previousAddress),
    previousAddressStatus: toFieldStr(pd.previousAddressStatus),
    previousLandlord: toFieldStr(pd.prevLandlordName ?? pd.previousLandlord),
    previousRent: toFieldStr(pd.prevMonthlyRent ?? pd.previousRent),
    previousLivingDate: toDateInput(pd.prevAddressStartDate ?? pd.previousLivingDate),
    maritalStatus: toFieldStr(pd.maritalStatus),
    dependents,
    accountantName: toFieldStr(pd.accountantName),
    accountantPhone: toFieldStr(pd.accountantPhone),
    accountantEmail: toFieldStr(pd.accountantEmail),
  };
};

const mapIncomeAssetsFromApi = (raw) => {
  if (!raw || typeof raw !== "object" || Object.keys(raw).length === 0) return null;
  return {
    employmentStatus: toFieldStr(raw.employmentStatus),
    occupation: toFieldStr(raw.occupation),
    employerName: toFieldStr(raw.employerName),
    employerPhone: toFieldStr(raw.employerPhone),
    jobStartDate: toDateInput(raw.jobStartDate),
    incomeAfterTax: toFieldStr(raw.incomeAfterTaxPerWeek ?? raw.incomeAfterTax),
    hasOtherIncome: toYesNo(raw.hasOtherIncome, "No"),
    otherIncomeSource: toFieldStr(raw.incomeSource ?? raw.otherIncomeSource),
    otherOccupation: toFieldStr(raw.additionalOccupation ?? raw.otherOccupation),
    otherEmployerName: toFieldStr(raw.additionalEmployerName ?? raw.otherEmployerName),
    otherEmployerPhone: toFieldStr(raw.additionalEmployerPhone ?? raw.otherEmployerPhone),
    otherJobStartDate: toDateInput(raw.additionalJobStartDate ?? raw.otherJobStartDate),
    realEstateValue: toFieldStr(raw.realEstateValue),
    superannuation: toFieldStr(raw.superannuationValue ?? raw.superannuation),
    vehicleValue: toFieldStr(raw.vehiclesValue ?? raw.vehicleValue),
    homeContentsValue: toFieldStr(raw.homeContentsValue),
  };
};

const mapExpensesLiabilitiesFromApi = (raw) => {
  if (!raw || typeof raw !== "object" || Object.keys(raw).length === 0) return null;
  return {
    monthlyRentShare: toFieldStr(raw.rentShare ?? raw.monthlyRentShare),
    monthlyLivingExpenses: toFieldStr(
      raw.foodEntertainmentClothing ?? raw.monthlyLivingExpenses
    ),
    monthlyUtilityExpenses: toFieldStr(
      raw.utilitiesInsuranceMobile ?? raw.monthlyUtilityExpenses
    ),
    hasCreditCard: toYesNo(raw.hasCreditCard, "No"),
    creditCardProvider: toFieldStr(raw.creditCardProvider),
    creditCardLimit: toFieldStr(raw.creditCardLimit),
    creditCardOwing: toCleanNumericStr(raw.combinedAmountOwed ?? raw.creditCardOwing),
    hasOtherLoan: toYesNo(raw.hasOtherLoan, "No"),
    otherLoanAmount: toFieldStr(raw.otherLoanAmountOwed ?? raw.otherLoanAmount),
    otherLoanRepayment: toFieldStr(
      raw.otherLoanMonthlyRepayment ?? raw.otherLoanRepayment
    ),
  };
};

const mapNeedsObjectivesFromApi = (raw) => {
  if (!raw || typeof raw !== "object" || Object.keys(raw).length === 0) return null;
  const exp = raw.financialExperience ? String(raw.financialExperience).toLowerCase() : "low";
  return {
    anticipateChanges: toYesNo(raw.anticipateChanges, "No"),
    anticipateChangesComment: toFieldStr(raw.anticipateChangesComment),
    financialExperience: ["low", "medium", "high"].includes(exp) ? exp : "low",
    hasEmergencyFund: toYesNo(raw.hasEmergencyFund, "No"),
    emergencyFundComment: toFieldStr(raw.emergencyFundComment),
    hasRepaymentProblems: toYesNo(
      raw.hadRepaymentProblems ?? raw.hasRepaymentProblems,
      "No"
    ),
    repaymentProblemsComment: toFieldStr(raw.repaymentProblemsComment),
    hasUnsatisfiedJudgments: toYesNo(raw.hasUnsatisfiedJudgments, "No"),
    unsatisfiedJudgmentsComment: toFieldStr(raw.unsatisfiedJudgmentsComment),
  };
};

const mapDocumentsFromApi = (rawDocs) => {
  const docMap = { ...INITIAL_DOCUMENTS };
  if (!rawDocs || typeof rawDocs !== "object") return docMap;

  if (Array.isArray(rawDocs)) {
    rawDocs.forEach((doc) => {
      if (!doc?.documentType) return;
      if (doc.filePath || doc.status === "uploaded") {
        docMap[doc.documentType] = doc;
      }
    });
    return docMap;
  }

  Object.keys(INITIAL_DOCUMENTS).forEach((key) => {
    const val = rawDocs[key];
    if (!val) return;
    if (typeof val === "string") {
      docMap[key] = { documentType: key, filePath: val };
    } else if (
      typeof val === "object" &&
      (val.filePath || val.originalFileName || val.fileName || val.name)
    ) {
      docMap[key] = val;
    }
  });
  return docMap;
};

const mergeServerIntoState = (prev, mapped, defaults) => {
  if (!mapped) return prev;
  const next = { ...prev };
  Object.entries(mapped).forEach(([key, value]) => {
    const isPrevAtDefault =
      prev[key] === undefined ||
      prev[key] === null ||
      prev[key] === "" ||
      prev[key] === defaults[key];
    if (isPrevAtDefault && value !== undefined && value !== null && value !== "") {
      next[key] = value;
    }
  });
  return next;
};

function CreateScenarioContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlDraftId = searchParams?.get("draftId");
  const { toast } = useToast();

  const [personalDetails, setPersonalDetails] = useState(INITIAL_PERSONAL_DETAILS);
  const [incomeAssets, setIncomeAssets] = useState(INITIAL_INCOME_ASSETS);
  const [expenseLiabilities, setExpenseLiabilities] = useState(
    INITIAL_EXPENSE_LIABILITIES
  );
  const [needsObjectives, setNeedsObjectives] = useState(INITIAL_NEEDS_OBJECTIVES);
  const [documents, setDocuments] = useState(INITIAL_DOCUMENTS);

  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [draftId, setDraftId] = useState(null);
  const [customerId, setCustomerId] = useState(null);
  const [existingCustomer, setExistingCustomer] = useState(null);
  const [customerSearchResults, setCustomerSearchResults] = useState([]);
  const [isSearchingCustomer, setIsSearchingCustomer] = useState(false);
  const searchTimerRef = useRef(null);
  const syncedDraftUrlRef = useRef(null);
  const [selectedLender, setSelectedLender] = useState(null);
  const [selectedLenderId, setSelectedLenderId] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [loanCategories, setLoanCategories] = useState([]);

  const resolveCategoryOptionValue = useCallback((rawId, categoriesList) => {
    if (rawId === undefined || rawId === null || rawId === "") return "";
    const target = String(rawId);
    const match = (categoriesList || []).find(
      (cat) => String(cat.publicId) === target || String(cat.id) === target
    );
    if (match) return String(match.publicId || match.id);
    return target;
  }, []);

  const syncDraftId = useCallback((nextId) => {
    if (!nextId) return;
    const normalized = String(nextId);
    setDraftId(normalized);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (url.searchParams.get("draftId") !== normalized) {
        url.searchParams.set("draftId", normalized);
        syncedDraftUrlRef.current = normalized;
        window.history.replaceState(null, "", url.pathname + url.search);
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await getPublicLoanCategories();
        if (cancelled) return;
        const list = Array.isArray(res?.data)
          ? res.data
          : res?.data?.categories || res?.data?.items || [];
        setLoanCategories(list);
        if (list.length > 0) {
          setSelectedCategoryId((prev) => {
            if (!prev) return String(list[0].publicId || list[0].id);
            return resolveCategoryOptionValue(prev, list);
          });
        }
      } catch {
        // ignore
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [resolveCategoryOptionValue]);

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [consent, setConsent] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [createdScenario, setCreatedScenario] = useState(null);
  const [uploadingField, setUploadingField] = useState(null);

  useEffect(() => {
    if (!urlDraftId) return;
    if (syncedDraftUrlRef.current === String(urlDraftId)) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await getScenarioDraft({ draftId: urlDraftId });
        if (cancelled || !res?.data) return;
        const d = res.data;
        const resolvedDraftId =
          d.draftPublicId || d.publicId || d.id || d.draftId || urlDraftId;
        setDraftId(String(resolvedDraftId));

        const rawCategoryId =
          d.loanCategoryId ??
          d.personalDetails?.loanCategoryId ??
          d.lenderSelection?.loanCategoryId;
        if (rawCategoryId !== undefined && rawCategoryId !== null) {
          setSelectedCategoryId(String(rawCategoryId));
        }

        const rawLenderId = d.lenderId ?? d.lenderSelection?.lenderId;
        if (rawLenderId !== undefined && rawLenderId !== null) {
          setSelectedLenderId(rawLenderId);
        }

        const step1Customer = d.personalDetails?.customer || null;
        const rawCustomerId =
          step1Customer?.publicId ||
          step1Customer?.id ||
          d.personalDetails?.customerId ||
          d.customerId;
        if (rawCustomerId) {
          setCustomerId(rawCustomerId);
        }
        if (step1Customer && (step1Customer.id || step1Customer.publicId)) {
          setExistingCustomer(step1Customer);
        }

        if (d.currentStep) setCurrentStep(Number(d.currentStep));

        const mappedPersonal = mapPersonalDetailsFromApi(
          d.personalDetails,
          step1Customer,
          d.data
        );
        if (mappedPersonal) {
          setPersonalDetails((prev) => ({ ...prev, ...mappedPersonal }));
        }

        const mappedIncome = mapIncomeAssetsFromApi(d.incomeAndAssets);
        if (mappedIncome) {
          setIncomeAssets((prev) => ({ ...prev, ...mappedIncome }));
        }

        const mappedExpenses = mapExpensesLiabilitiesFromApi(d.expensesLiabilities);
        if (mappedExpenses) {
          setExpenseLiabilities((prev) => ({ ...prev, ...mappedExpenses }));
        }

        const mappedNeeds = mapNeedsObjectivesFromApi(d.needsObjectives);
        if (mappedNeeds) {
          setNeedsObjectives((prev) => ({ ...prev, ...mappedNeeds }));
        }

        if (d.documents) {
          setDocuments(mapDocumentsFromApi(d.documents));
        }
      } catch (err) {
        if (!cancelled) {
          toast.error(err?.message || "Failed to load scenario draft.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [urlDraftId, toast]);

  const effectiveCategoryId = resolveCategoryOptionValue(
    selectedCategoryId,
    loanCategories
  );

  const handleUploadDocument = async (documentType, file) => {
    setUploadingField(documentType);
    try {
      const res = await uploadScenarioDocument({
        documentType,
        file,
        ...(draftId ? { draftId } : {}),
        ...(customerId ? { customerId } : {}),
      });
      if (res?.data?.draftPublicId || res?.data?.draftId) {
        syncDraftId(res.data.draftPublicId || res.data.draftId);
      }
      setDocuments((prev) => ({
        ...prev,
        [documentType]: res?.data?.document ||
          res?.data || {
            documentType,
            originalFileName: file.name,
            fileSize: file.size,
          },
      }));
      setErrors((prev) => ({ ...prev, [documentType]: undefined }));
      toast.success("Document uploaded.");
    } catch (err) {
      toast.error(err?.message || "Failed to upload document.");
    } finally {
      setUploadingField(null);
    }
  };

  const handleDeleteDocument = async (documentType) => {
    try {
      await deleteScenarioDocument(
        documentType,
        draftId ? { draftId } : {}
      );
      setDocuments((prev) => ({ ...prev, [documentType]: null }));
      toast.success("Document removed.");
    } catch (err) {
      toast.error(err?.message || "Failed to remove document.");
    }
  };

  const validateStep = () => {
    const newErrors = {};
    if (currentStep === 1) {
      if (isEmptyField(personalDetails.loanAmount))
        newErrors.loanAmount = "Required field";
      if (isEmptyField(personalDetails.loanType))
        newErrors.loanType = "Required field";
      if (isEmptyField(personalDetails.citizenshipStatus))
        newErrors.citizenshipStatus = "Required field";
      if (isEmptyField(personalDetails.applyingAs))
        newErrors.applyingAs = "Required field";
      if (isEmptyField(personalDetails.fullName))
        newErrors.fullName = "Required field";
      if (isEmptyField(personalDetails.email))
        newErrors.email = "Required field";
      if (isEmptyField(personalDetails.phone))
        newErrors.phone = "Required field";
      if (isEmptyField(personalDetails.dob))
        newErrors.dob = "Required field";
      if (isEmptyField(personalDetails.currentAddress))
        newErrors.currentAddress = "Required field";
      if (isEmptyField(personalDetails.currentAddressStatus))
        newErrors.currentAddressStatus = "Required field";
      if (personalDetails.currentAddressStatus === "renting") {
        if (isEmptyField(personalDetails.currentLandlord))
          newErrors.currentLandlord = "Required field";
        if (isEmptyField(personalDetails.currentRent))
          newErrors.currentRent = "Required field";
      }
      if (isEmptyField(personalDetails.currentLivingDate))
        newErrors.currentLivingDate = "Required field";
      if (personalDetails.previousAddressStatus === "renting") {
        if (isEmptyField(personalDetails.previousLandlord))
          newErrors.previousLandlord = "Required field";
        if (isEmptyField(personalDetails.previousRent))
          newErrors.previousRent = "Required field";
      }
      if (isEmptyField(personalDetails.maritalStatus))
        newErrors.maritalStatus = "Required field";
      if (isEmptyField(personalDetails.dependents))
        newErrors.dependents = "Required field";
    } else if (currentStep === 2) {
      if (isEmptyField(incomeAssets.employmentStatus))
        newErrors.employmentStatus = "Required field";
      if (isEmptyField(incomeAssets.occupation))
        newErrors.occupation = "Required field";
      if (isEmptyField(incomeAssets.employerName))
        newErrors.employerName = "Required field";
      if (isEmptyField(incomeAssets.employerPhone))
        newErrors.employerPhone = "Required field";
      if (isEmptyField(incomeAssets.jobStartDate))
        newErrors.jobStartDate = "Required field";
      if (isEmptyField(incomeAssets.incomeAfterTax))
        newErrors.incomeAfterTax = "Required field";
      if (incomeAssets.hasOtherIncome === "Yes") {
        if (isEmptyField(incomeAssets.otherIncomeSource))
          newErrors.otherIncomeSource = "Required field";
        if (isEmptyField(incomeAssets.otherOccupation))
          newErrors.otherOccupation = "Required field";
        if (isEmptyField(incomeAssets.otherEmployerName))
          newErrors.otherEmployerName = "Required field";
        if (isEmptyField(incomeAssets.otherEmployerPhone))
          newErrors.otherEmployerPhone = "Required field";
        if (isEmptyField(incomeAssets.otherJobStartDate))
          newErrors.otherJobStartDate = "Required field";
      }
      if (isEmptyField(incomeAssets.realEstateValue))
        newErrors.realEstateValue = "Required field";
      if (isEmptyField(incomeAssets.superannuation))
        newErrors.superannuation = "Required field";
      if (isEmptyField(incomeAssets.vehicleValue))
        newErrors.vehicleValue = "Required field";
      if (isEmptyField(incomeAssets.homeContentsValue))
        newErrors.homeContentsValue = "Required field";
    } else if (currentStep === 3) {
      if (isEmptyField(expenseLiabilities.monthlyRentShare))
        newErrors.monthlyRentShare = "Required field";
      if (isEmptyField(expenseLiabilities.monthlyLivingExpenses))
        newErrors.monthlyLivingExpenses = "Required field";
      if (isEmptyField(expenseLiabilities.monthlyUtilityExpenses))
        newErrors.monthlyUtilityExpenses = "Required field";
      if (expenseLiabilities.hasCreditCard === "Yes") {
        if (isEmptyField(expenseLiabilities.creditCardProvider))
          newErrors.creditCardProvider = "Required field";
        if (isEmptyField(expenseLiabilities.creditCardLimit))
          newErrors.creditCardLimit = "Required field";
        if (isEmptyField(expenseLiabilities.creditCardOwing))
          newErrors.creditCardOwing = "Required field";
      }
      if (expenseLiabilities.hasOtherLoan === "Yes") {
        if (isEmptyField(expenseLiabilities.otherLoanAmount))
          newErrors.otherLoanAmount = "Required field";
        if (isEmptyField(expenseLiabilities.otherLoanRepayment))
          newErrors.otherLoanRepayment = "Required field";
      }
    } else if (currentStep === 4) {
      if (isEmptyField(needsObjectives.financialExperience))
        newErrors.financialExperience = "Required field";
      if (
        needsObjectives.anticipateChanges === "Yes" &&
        isEmptyField(needsObjectives.anticipateChangesComment)
      )
        newErrors.anticipateChangesComment = "Required field";
      if (
        needsObjectives.hasEmergencyFund === "Yes" &&
        isEmptyField(needsObjectives.emergencyFundComment)
      )
        newErrors.emergencyFundComment = "Required field";
      if (
        needsObjectives.hasRepaymentProblems === "Yes" &&
        isEmptyField(needsObjectives.repaymentProblemsComment)
      )
        newErrors.repaymentProblemsComment = "Required field";
      if (
        needsObjectives.hasUnsatisfiedJudgments === "Yes" &&
        isEmptyField(needsObjectives.unsatisfiedJudgmentsComment)
      )
        newErrors.unsatisfiedJudgmentsComment = "Required field";
    } else if (currentStep === 5) {
      if (!documents.driverLicenseFront)
        newErrors.driverLicenseFront = "Required field";
      if (!documents.driverLicenseRear)
        newErrors.driverLicenseRear = "Required field";
      if (!documents.medicareOrPassport)
        newErrors.medicareOrPassport = "Required field";
      if (!documents.lastPayslip) newErrors.lastPayslip = "Required field";
      if (!documents.secondLastPayslip)
        newErrors.secondLastPayslip = "Required field";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const applyCustomerSelection = (c) => {
    if (!c) return;
    setExistingCustomer(c);
    setCustomerId(c.publicId || c.id);
    setCustomerSearchResults([]);
    setPersonalDetails((prev) => ({
      ...prev,
      fullName: c.fullName || prev.fullName,
      email: c.email || prev.email,
      phone: c.phone || prev.phone,
      dob: c.dob ? toDateInput(c.dob) : prev.dob,
    }));
  };

  const triggerCustomerSearch = (params) => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(async () => {
      setIsSearchingCustomer(true);
      try {
        const res = await searchScenarioCustomers(params);
        if (params.q) {
          const list = Array.isArray(res?.data) ? res.data : [];
          setCustomerSearchResults(list);
        } else if (res?.exists && res?.data) {
          applyCustomerSelection(res.data);
        } else {
          setExistingCustomer(null);
          setCustomerId(null);
        }
      } catch {
        if (params.q) {
          setCustomerSearchResults([]);
        } else {
          setExistingCustomer(null);
          setCustomerId(null);
        }
      } finally {
        setIsSearchingCustomer(false);
      }
    }, 450);
  };

  const handleEmailSearch = (emailVal) => {
    const trimmed = emailVal.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setExistingCustomer(null);
      setCustomerId(null);
      return;
    }
    triggerCustomerSearch({ email: trimmed });
  };

  const handleQuerySearch = (qVal) => {
    const trimmed = qVal.trim();
    if (trimmed.length < 2) {
      setCustomerSearchResults([]);
      return;
    }
    triggerCustomerSearch({ q: trimmed });
  };

  const ensureCustomerId = async () => {
    if (customerId) return customerId;
    if (
      !personalDetails.email?.trim() ||
      !personalDetails.fullName?.trim() ||
      !personalDetails.phone?.trim() ||
      !personalDetails.dob
    ) {
      return null;
    }
    const res = await findOrCreateScenarioCustomer({
      fullName: personalDetails.fullName.trim(),
      email: personalDetails.email.trim(),
      phone: personalDetails.phone.trim(),
      dob: personalDetails.dob,
      countryId: 14,
      countryCode: "+61",
    });
    const cid =
      res?.data?.publicId ||
      res?.data?.id ||
      res?.data?.customer?.publicId ||
      res?.data?.customer?.id ||
      null;
    if (cid) setCustomerId(cid);
    return cid;
  };

  const buildPersonalDetailsPayload = () => ({
    loanAmount: toNum(personalDetails.loanAmount),
    typeOfHomeLoan: personalDetails.loanType,
    citizenshipStatus: personalDetails.citizenshipStatus,
    whoIsApplying: personalDetails.applyingAs,
    currentAddress: personalDetails.currentAddress,
    currentAddressStatus: personalDetails.currentAddressStatus,
    ...(personalDetails.currentAddressStatus === "renting" ||
    !isEmptyField(personalDetails.currentLandlord)
      ? { landlordName: personalDetails.currentLandlord }
      : {}),
    ...(personalDetails.currentAddressStatus === "renting" ||
    !isEmptyField(personalDetails.currentRent)
      ? { monthlyRent: toNum(personalDetails.currentRent) }
      : {}),
    currentAddressStartDate: personalDetails.currentLivingDate,
    ...(!isEmptyField(personalDetails.previousAddress)
      ? { previousAddress: personalDetails.previousAddress }
      : {}),
    ...(!isEmptyField(personalDetails.previousAddressStatus)
      ? { previousAddressStatus: personalDetails.previousAddressStatus }
      : {}),
    ...(personalDetails.previousAddressStatus === "renting" ||
    !isEmptyField(personalDetails.previousLandlord)
      ? { prevLandlordName: personalDetails.previousLandlord }
      : {}),
    ...(personalDetails.previousAddressStatus === "renting" ||
    !isEmptyField(personalDetails.previousRent)
      ? { prevMonthlyRent: toNum(personalDetails.previousRent) }
      : {}),
    ...(!isEmptyField(personalDetails.previousLivingDate)
      ? { prevAddressStartDate: personalDetails.previousLivingDate }
      : {}),
    maritalStatus: personalDetails.maritalStatus,
    dependentsCount: toNum(personalDetails.dependents),
    accountantName: personalDetails.accountantName,
    accountantPhone: personalDetails.accountantPhone,
    accountantEmail: personalDetails.accountantEmail,
  });

  const buildIncomeAssetsPayload = () => {
    const hasOther = incomeAssets.hasOtherIncome === "Yes";
    return {
      employmentStatus: incomeAssets.employmentStatus,
      occupation: incomeAssets.occupation,
      employerName: incomeAssets.employerName,
      employerPhone: incomeAssets.employerPhone,
      jobStartDate: incomeAssets.jobStartDate,
      incomeAfterTaxPerWeek: toNum(incomeAssets.incomeAfterTax),
      hasOtherIncome: hasOther,
      ...(hasOther
        ? {
            incomeSource: incomeAssets.otherIncomeSource,
            additionalOccupation: incomeAssets.otherOccupation,
            additionalEmployerName: incomeAssets.otherEmployerName,
            additionalEmployerPhone: incomeAssets.otherEmployerPhone,
            additionalJobStartDate: incomeAssets.otherJobStartDate,
          }
        : {}),
      realEstateValue: toNum(incomeAssets.realEstateValue),
      superannuationValue: toNum(incomeAssets.superannuation),
      vehiclesValue: toNum(incomeAssets.vehicleValue),
      homeContentsValue: toNum(incomeAssets.homeContentsValue),
    };
  };

  const buildExpensesLiabilitiesPayload = () => {
    const hasCard = expenseLiabilities.hasCreditCard === "Yes";
    const hasLoan = expenseLiabilities.hasOtherLoan === "Yes";
    return {
      rentShare: toNum(expenseLiabilities.monthlyRentShare),
      foodEntertainmentClothing: toNum(expenseLiabilities.monthlyLivingExpenses),
      utilitiesInsuranceMobile: toNum(expenseLiabilities.monthlyUtilityExpenses),
      hasCreditCard: hasCard,
      ...(hasCard
        ? {
            creditCardProvider: expenseLiabilities.creditCardProvider,
            creditCardLimit: toNum(expenseLiabilities.creditCardLimit),
            combinedAmountOwed: toNum(expenseLiabilities.creditCardOwing),
          }
        : {}),
      hasOtherLoan: hasLoan,
      ...(hasLoan
        ? {
            otherLoanAmountOwed: toNum(expenseLiabilities.otherLoanAmount),
            otherLoanMonthlyRepayment: toNum(expenseLiabilities.otherLoanRepayment),
          }
        : {}),
    };
  };

  const buildNeedsObjectivesPayload = () => {
    const anticipate = needsObjectives.anticipateChanges === "Yes";
    const emergency = needsObjectives.hasEmergencyFund === "Yes";
    const problems = needsObjectives.hasRepaymentProblems === "Yes";
    const judgments = needsObjectives.hasUnsatisfiedJudgments === "Yes";
    return {
      anticipateChanges: anticipate,
      ...(anticipate
        ? { anticipateChangesComment: needsObjectives.anticipateChangesComment }
        : {}),
      financialExperience: (
        needsObjectives.financialExperience || "low"
      ).toLowerCase(),
      hasEmergencyFund: emergency,
      ...(emergency
        ? { emergencyFundComment: needsObjectives.emergencyFundComment }
        : {}),
      hadRepaymentProblems: problems,
      ...(problems
        ? { repaymentProblemsComment: needsObjectives.repaymentProblemsComment }
        : {}),
      hasUnsatisfiedJudgments: judgments,
      ...(judgments
        ? {
            unsatisfiedJudgmentsComment:
              needsObjectives.unsatisfiedJudgmentsComment,
          }
        : {}),
    };
  };

  const buildDraftPayload = async () => {
    let cid = customerId;
    if (!cid) {
      try {
        cid = await ensureCustomerId();
      } catch {
        cid = null;
      }
    }
    const activeLenderId =
      selectedLender?.publicId || selectedLender?.id || selectedLenderId;
    return {
      ...(draftId ? { draftId } : {}),
      ...(cid ? { customerId: cid } : {}),
      ...(!cid &&
      (personalDetails.fullName ||
        personalDetails.email ||
        personalDetails.phone ||
        personalDetails.dob)
        ? {
            customer: {
              fullName: personalDetails.fullName.trim(),
              email: personalDetails.email.trim(),
              phone: personalDetails.phone.trim(),
              dob: personalDetails.dob || undefined,
            },
          }
        : {}),
      ...(effectiveCategoryId ? { loanCategoryId: effectiveCategoryId } : {}),
      ...(activeLenderId ? { lenderId: activeLenderId } : {}),
      currentStep,
      personalDetails: buildPersonalDetailsPayload(),
      incomeAndAssets: buildIncomeAssetsPayload(),
      expensesLiabilities: buildExpensesLiabilitiesPayload(),
      needsObjectives: buildNeedsObjectivesPayload(),
    };
  };

  const hydrateStepFromServer = useCallback(
    async (stepNumber, activeDraftId) => {
      if (!activeDraftId) return;
      try {
        const res = await getScenarioStep(stepNumber, { draftId: activeDraftId });
        const stepPayload = res?.data;
        if (!stepPayload) return;

        if (stepNumber === 1 && stepPayload.data) {
          const s1 = stepPayload.data;
          if (s1.loanCategoryId !== undefined && s1.loanCategoryId !== null) {
            setSelectedCategoryId((prev) =>
              prev || resolveCategoryOptionValue(s1.loanCategoryId, loanCategories)
            );
          }
          if (s1.customer?.publicId || s1.customer?.id || s1.customerId) {
            setCustomerId((prev) => prev || s1.customer?.publicId || s1.customer?.id || s1.customerId);
          }
          if (s1.customer && (s1.customer.id || s1.customer.publicId)) {
            setExistingCustomer((prev) => prev || s1.customer);
          }
          const mapped = mapPersonalDetailsFromApi(s1, s1.customer);
          if (mapped) {
            setPersonalDetails((prev) =>
              mergeServerIntoState(prev, mapped, INITIAL_PERSONAL_DETAILS)
            );
          }
        } else if (stepNumber === 2 && stepPayload.data) {
          const mapped = mapIncomeAssetsFromApi(stepPayload.data);
          if (mapped) {
            setIncomeAssets((prev) =>
              mergeServerIntoState(prev, mapped, INITIAL_INCOME_ASSETS)
            );
          }
        } else if (stepNumber === 3 && stepPayload.data) {
          const mapped = mapExpensesLiabilitiesFromApi(stepPayload.data);
          if (mapped) {
            setExpenseLiabilities((prev) =>
              mergeServerIntoState(prev, mapped, INITIAL_EXPENSE_LIABILITIES)
            );
          }
        } else if (stepNumber === 4 && stepPayload.data) {
          const mapped = mapNeedsObjectivesFromApi(stepPayload.data);
          if (mapped) {
            setNeedsObjectives((prev) =>
              mergeServerIntoState(prev, mapped, INITIAL_NEEDS_OBJECTIVES)
            );
          }
        } else if (stepNumber === 5 && stepPayload.documents) {
          const mapped = mapDocumentsFromApi(stepPayload.documents);
          setDocuments((prev) => {
            const next = { ...mapped };
            Object.entries(prev).forEach(([k, v]) => {
              if (v) next[k] = v;
            });
            return next;
          });
        } else if (stepNumber === 6 && stepPayload.data) {
          if (stepPayload.data.lenderId) {
            setSelectedLenderId((prev) => prev || stepPayload.data.lenderId);
          }
          if (stepPayload.data.loanCategoryId) {
            setSelectedCategoryId((prev) =>
              prev ||
              resolveCategoryOptionValue(
                stepPayload.data.loanCategoryId,
                loanCategories
              )
            );
          }
        }
      } catch {
        // Keep in-memory state if step fetch fails
      }
    },
    [loanCategories, resolveCategoryOptionValue]
  );

  const handleNext = async () => {
    if (!validateStep()) return;

    setIsSubmitting(true);
    try {
      let activeCustomerId = customerId;
      let nextDraftId = draftId;

      if (currentStep === 1) {
        activeCustomerId = await ensureCustomerId();
        const res = await saveScenarioStep(1, {
          ...(draftId ? { draftId } : {}),
          ...(activeCustomerId ? { customerId: activeCustomerId } : {}),
          ...(effectiveCategoryId ? { loanCategoryId: effectiveCategoryId } : {}),
          personalDetails: buildPersonalDetailsPayload(),
        });
        nextDraftId =
          res?.data?.draftPublicId || res?.data?.draftId || res?.data?.id || draftId;
        if (nextDraftId) syncDraftId(nextDraftId);
      } else if (currentStep === 2) {
        const res = await saveScenarioStep(2, {
          ...(draftId ? { draftId } : {}),
          ...(activeCustomerId ? { customerId: activeCustomerId } : {}),
          incomeAndAssets: buildIncomeAssetsPayload(),
        });
        nextDraftId =
          res?.data?.draftPublicId || res?.data?.draftId || res?.data?.id || draftId;
        if (nextDraftId) syncDraftId(nextDraftId);
      } else if (currentStep === 3) {
        const res = await saveScenarioStep(3, {
          ...(draftId ? { draftId } : {}),
          ...(activeCustomerId ? { customerId: activeCustomerId } : {}),
          expensesLiabilities: buildExpensesLiabilitiesPayload(),
        });
        nextDraftId =
          res?.data?.draftPublicId || res?.data?.draftId || res?.data?.id || draftId;
        if (nextDraftId) syncDraftId(nextDraftId);
      } else if (currentStep === 4) {
        const res = await saveScenarioStep(4, {
          ...(draftId ? { draftId } : {}),
          ...(activeCustomerId ? { customerId: activeCustomerId } : {}),
          needsObjectives: buildNeedsObjectivesPayload(),
        });
        nextDraftId =
          res?.data?.draftPublicId || res?.data?.draftId || res?.data?.id || draftId;
        if (nextDraftId) syncDraftId(nextDraftId);
      }

      const targetStep = Math.min(6, currentStep + 1);
      setCurrentStep(targetStep);
      setErrors({});
    } catch (err) {
      toast.error(err?.message || `Failed to save step ${currentStep}.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    const targetStep = Math.max(1, currentStep - 1);
    setCurrentStep(targetStep);
    setErrors({});
    if (draftId) {
      hydrateStepFromServer(targetStep, draftId);
    }
  };

  const handleStepClick = (targetStep) => {
    if (targetStep < currentStep) {
      setCurrentStep(targetStep);
      setErrors({});
      if (draftId) {
        hydrateStepFromServer(targetStep, draftId);
      }
    }
  };

  const handleLenderSelect = useCallback(
    ({ lender, product, loanCategoryId }) => {
      setSelectedLender(lender);
      setSelectedLenderId(lender?.publicId || lender?.id || null);
      setSelectedProduct(product);
      if (
        loanCategoryId !== undefined &&
        loanCategoryId !== null &&
        loanCategoryId !== ""
      ) {
        setSelectedCategoryId(
          resolveCategoryOptionValue(loanCategoryId, loanCategories)
        );
      }
    },
    [loanCategories, resolveCategoryOptionValue]
  );

  const getNextText = () => {
    if (currentStep === 1) return "Next Income & Assets";
    if (currentStep === 2) return "Next Expense & Liabilities";
    if (currentStep === 3) return "Next Needs & Objectives";
    if (currentStep === 4) return "Next Documents";
    return "Next Step";
  };

  if (createdScenario) {
    return (
      <ScenarioCreatedSuccess
        scenarioCode={createdScenario.code}
        customerName={personalDetails.fullName || "Customer"}
        loanType={
          selectedProduct?.loanCategory?.name ||
          selectedProduct?.name ||
          "Home Loan"
        }
        lenderName={selectedLender?.name}
        productName={
          selectedProduct?.loanCategory?.name || selectedProduct?.name
        }
        amount={personalDetails.loanAmount}
        onCreateAnother={() => {
          setCreatedScenario(null);
          setCurrentStep(1);
          setDraftId(null);
          syncedDraftUrlRef.current = null;
          setCustomerId(null);
          setExistingCustomer(null);
          setCustomerSearchResults([]);
          setPersonalDetails(INITIAL_PERSONAL_DETAILS);
          setIncomeAssets(INITIAL_INCOME_ASSETS);
          setExpenseLiabilities(INITIAL_EXPENSE_LIABILITIES);
          setNeedsObjectives(INITIAL_NEEDS_OBJECTIVES);
          setDocuments(INITIAL_DOCUMENTS);
          setSelectedLender(null);
          setSelectedLenderId(null);
          setSelectedProduct(null);
          setSelectedCategoryId(
            loanCategories.length > 0
              ? String(loanCategories[0].publicId || loanCategories[0].id)
              : null
          );
          if (typeof window !== "undefined") {
            const url = new URL(window.location.href);
            url.searchParams.delete("draftId");
            window.history.replaceState(null, "", url.pathname + url.search);
          }
        }}
      />
    );
  }

  return (
    <div>
      {/* Top Select Loan Type Card */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 mb-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-8">
          <label className="block text-xs font-semibold text-text-dark mb-1.5">
            Select Loan Type<span className="text-red-500 ml-0.5">*</span>
          </label>
          <div className="relative">
            <select
              value={effectiveCategoryId || ""}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              className="appearance-none w-full bg-[#f8f9fa] border border-gray-200 rounded-xl pl-4 pr-10 py-3 text-sm font-medium text-text-dark outline-none cursor-pointer focus:border-primary"
            >
              <option value="" disabled>
                Select Loan Type
              </option>
              {loanCategories.map((cat) => (
                <option
                  key={cat.publicId || cat.id}
                  value={String(cat.publicId || cat.id)}
                >
                  {cat.name || cat.title}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-text-dark absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        <div className="lg:col-span-4 bg-[#eef4ff] border border-blue-100 rounded-xl p-4 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <p className="text-xs text-text-primary leading-relaxed">
            The information you provide will help us match the best lenders and
            products for your customer
          </p>
        </div>
      </div>

      <Steps currentStep={currentStep} onStepClick={handleStepClick} />

      {currentStep === 1 && (
        <div className="w-full mt-8">
          <PersonalDetails
            data={personalDetails}
            errors={errors}
            onChange={setPersonalDetails}
            existingCustomer={existingCustomer}
            customerSearchResults={customerSearchResults}
            onSelectCustomer={applyCustomerSelection}
            isSearchingCustomer={isSearchingCustomer}
            onEmailSearch={handleEmailSearch}
            onQuerySearch={handleQuerySearch}
          />
        </div>
      )}

      {currentStep === 2 && (
        <div className="w-full mt-8">
          <IncomeAssets
            data={incomeAssets}
            errors={errors}
            onChange={setIncomeAssets}
          />
        </div>
      )}

      {currentStep === 3 && (
        <div className="w-full mt-8">
          <ExpenseLiabilities
            data={expenseLiabilities}
            errors={errors}
            onChange={setExpenseLiabilities}
          />
        </div>
      )}

      {currentStep === 4 && (
        <div className="w-full mt-8">
          <NeedsObjective
            data={needsObjectives}
            errors={errors}
            onChange={setNeedsObjectives}
          />
        </div>
      )}

      {currentStep === 5 && (
        <div className="w-full mt-8">
          <Documents
            data={documents}
            errors={errors}
            onChange={setDocuments}
            onUpload={handleUploadDocument}
            onDelete={handleDeleteDocument}
            uploadingField={uploadingField}
          />
        </div>
      )}

      {currentStep === 6 && (
        <div className="w-full mt-8">
          <LenderSelection
            selectedLenderId={selectedLender?.publicId || selectedLender?.id || selectedLenderId}
            selectedProductId={
              selectedProduct?.publicId ||
              selectedProduct?.loanCategory?.publicId ||
              selectedProduct?.loanCategoryId ||
              selectedProduct?.id ||
              effectiveCategoryId
            }
            selectedCategoryId={effectiveCategoryId}
            onSelect={handleLenderSelect}
          />
        </div>
      )}

      <div className="flex items-center justify-between mt-8">
        <button
          type="button"
          onClick={() => {
            if (currentStep === 1) {
              setShowLeaveModal(true);
            } else {
              handleBack();
            }
          }}
          className="flex items-center gap-2 border border-gray-200 text-text-dark font-semibold px-5 py-3 rounded-xl transition-colors hover:bg-gray-50 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />{" "}
          {currentStep === 1 ? "Cancel" : "Previous"}
        </button>
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={isSavingDraft}
            onClick={async () => {
              setIsSavingDraft(true);
              try {
                const payload = await buildDraftPayload();
                const res = await saveScenarioDraft(payload);
                const nextId =
                  res?.data?.draftPublicId ||
                  res?.data?.publicId ||
                  res?.data?.id ||
                  res?.data?.draftId;
                if (nextId) syncDraftId(nextId);
                toast.success("Scenario saved as draft.");
              } catch (err) {
                toast.error(err?.message || "Failed to save draft.");
              } finally {
                setIsSavingDraft(false);
              }
            }}
            className="border border-primary text-primary font-semibold px-5 py-3 rounded-xl hover:bg-primary/5 transition-colors cursor-pointer disabled:opacity-60"
          >
            {isSavingDraft ? "Saving..." : "Save as Draft"}
          </button>

          {currentStep < 6 ? (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleNext}
              className="flex items-center gap-2 bg-[#596df2] text-white font-semibold px-5 py-3 rounded-xl hover:bg-[#4b5cdc] transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSubmitting
                ? "Saving..."
                : currentStep === 5
                ? "Next Select Lender"
                : getNextText()}{" "}
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (!selectedLender) {
                  toast.error("Please select a lender and product first.");
                  return;
                }
                setShowSubmitModal(true);
              }}
              className="flex items-center gap-2 bg-[#596df2] text-white font-semibold px-5 py-3 rounded-xl hover:bg-[#4b5cdc] transition-colors cursor-pointer"
            >
              Create Scenario <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      <SubmitScenarioModal
        isOpen={showSubmitModal}
        customerName={personalDetails.fullName}
        loanType={
          selectedProduct?.loanCategory?.name ||
          selectedProduct?.name ||
          "Home Loan"
        }
        loanAmount={personalDetails.loanAmount}
        homeLoanType={personalDetails.loanType}
        lenderName={selectedLender?.name}
        productName={
          selectedProduct?.loanCategory?.name || selectedProduct?.name
        }
        uploadedDocsCount={Object.values(documents).filter(Boolean).length}
        totalDocsCount={5}
        consent={consent}
        onConsentChange={setConsent}
        onClose={() => setShowSubmitModal(false)}
        isSubmitting={isSubmitting}
        onSubmit={async () => {
          setIsSubmitting(true);
          try {
            const activeLenderId =
              selectedLender?.publicId || selectedLender?.id || selectedLenderId;
            if (activeLenderId && effectiveCategoryId) {
              await saveScenarioStep(6, {
                ...(draftId ? { draftId } : {}),
                lenderId: activeLenderId,
                loanCategoryId: effectiveCategoryId,
              });
            }
            const res = await submitScenario({
              ...(draftId ? { draftId } : {}),
              clientConsentConfirmed: consent,
            });
            setShowSubmitModal(false);
            setCreatedScenario({
              code:
                res?.data?.scenarioSerialNumber ||
                res?.data?.scenarioCode ||
                res?.data?.code ||
                `SCN ${res?.data?.id || 1025}`,
            });
            toast.success("Scenario created successfully!");
          } catch (err) {
            toast.error(err?.message || "Failed to submit scenario.");
          } finally {
            setIsSubmitting(false);
          }
        }}
      />

      {/* Leave Without Saving Modal */}
      <LeaveWithoutSavingModal
        isOpen={showLeaveModal}
        onStay={() => setShowLeaveModal(false)}
        onLeave={() => router.push("/dashboard/scenarios")}
        isSaving={isSavingDraft}
        onSaveDraft={async () => {
          setIsSavingDraft(true);
          try {
            const payload = await buildDraftPayload();
            const res = await saveScenarioDraft(payload);
            const nextId =
              res?.data?.draftPublicId ||
              res?.data?.publicId ||
              res?.data?.id ||
              res?.data?.draftId;
            if (nextId) syncDraftId(nextId);
            toast.success("Draft saved.");
            router.push("/dashboard/scenarios");
          } catch (err) {
            toast.error(err?.message || "Failed to save draft.");
          } finally {
            setIsSavingDraft(false);
          }
        }}
      />
    </div>
  );
}

export default function CreateScenarioPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-text-primary">Loading...</div>}>
      <CreateScenarioContent />
    </Suspense>
  );
}
