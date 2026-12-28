import { Loader2, Trash2, UploadCloud } from "lucide-react";

const DOCUMENT_FIELDS = [
  { key: "driverLicenseFront", label: "Driver License(Front)" },
  { key: "driverLicenseRear", label: "Driver License(Rear)" },
  { key: "medicareOrPassport", label: "Medicare/Passport" },
  { key: "lastPayslip", label: "Last Payslip" },
  { key: "secondLastPayslip", label: "Second Last Payslip" },
];

const FileUploadArea = ({
  label,
  required,
  error,
  file,
  isUploading,
  onSelect,
  onRemove,
}) => {
  const fileName =
    file?.originalFileName ||
    file?.fileName ||
    file?.name ||
    (typeof file?.filePath === "string"
      ? file.filePath.split("/").pop()
      : "") ||
    (typeof file === "string" ? file.split("/").pop() : "");

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-semibold text-text-dark">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const dropped = e.dataTransfer.files?.[0];
          if (dropped) onSelect(dropped);
        }}
        className={`relative flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-8 transition-colors bg-[#f8f9fa] ${
          error
            ? "border-red-500 bg-red-50"
            : "border-primary/50 hover:bg-primary/5"
        }`}
      >
        {isUploading ? (
          <Loader2 className="w-8 h-8 text-primary mb-3 animate-spin" />
        ) : (
          <UploadCloud className="w-8 h-8 text-primary mb-3" />
        )}
        <p className="text-sm text-text-dark font-medium mb-3">
          {isUploading ? "Uploading..." : "Drag and drop files here"}
        </p>
        <label className="border border-primary text-primary px-6 py-2 rounded-lg text-sm font-semibold cursor-pointer hover:bg-primary/5 transition-colors">
          Browse File
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            disabled={isUploading}
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                onSelect(e.target.files[0]);
                e.target.value = "";
              }
            }}
          />
        </label>
        {fileName && (
          <div className="mt-4 flex items-center gap-2 max-w-full px-3 py-1.5 rounded-lg bg-white border border-gray-200">
            <p className="text-xs sm:text-sm text-green-600 font-medium truncate">
              {fileName}
            </p>
            {onRemove && (
              <button
                type="button"
                onClick={onRemove}
                className="p-1 text-gray-400 hover:text-red-500 cursor-pointer shrink-0"
                aria-label={`Remove ${label}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
};

export default function Documents({
  data,
  errors = {},
  onChange,
  onUpload,
  onDelete,
  uploadingField,
}) {
  const handleSelect = (fieldKey) => (file) => {
    if (onUpload) {
      onUpload(fieldKey, file);
    } else if (onChange) {
      onChange({ ...data, [fieldKey]: file });
    }
  };

  const handleRemove = (fieldKey) => () => {
    if (onDelete) {
      onDelete(fieldKey);
    } else if (onChange) {
      onChange({ ...data, [fieldKey]: null });
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h3 className="text-xl font-bold text-text-dark mb-6">Documents</h3>

        <div className="bg-[#f8f9fa] rounded-2xl border border-gray-100 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {DOCUMENT_FIELDS.map((field) => (
              <FileUploadArea
                key={field.key}
                label={field.label}
                required
                error={errors[field.key]}
                file={data[field.key]}
                isUploading={uploadingField === field.key}
                onSelect={handleSelect(field.key)}
                onRemove={data[field.key] ? handleRemove(field.key) : undefined}
              />
            ))}
          </div>

          <p className="text-gray-400 text-sm font-medium mt-8">
            Max file size: 10MB per file.
          </p>
        </div>
      </div>
    </div>
  );
}
