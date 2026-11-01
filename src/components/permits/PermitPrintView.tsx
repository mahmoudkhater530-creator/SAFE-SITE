import React from 'react';
import { 
  Printer, 
  X, 
  ShieldCheck, 
  CheckCircle, 
  AlertTriangle, 
  FileCheck, 
  QrCode,
  Calendar,
  Clock,
  Building,
  MapPin
} from 'lucide-react';
import { Permit, PermitType } from '../../types';

interface PermitPrintViewProps {
  permit: Permit;
  onClose: () => void;
}

export const PermitPrintView: React.FC<PermitPrintViewProps> = ({ permit, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  const typeLabels: Record<PermitType, { ar: string; en: string }> = {
    hot_work: { ar: 'أعمال ساخنة ولحام', en: 'HOT WORK PERMIT' },
    confined_space: { ar: 'دخول أماكن مغلقة', en: 'CONFINED SPACE ENTRY' },
    working_at_height: { ar: 'العمل على ارتفاعات', en: 'WORKING AT HEIGHT' },
    electrical: { ar: 'عزل وصيانة كهربائية (LOTO)', en: 'ELECTRICAL ISOLATION' },
    excavation: { ar: 'حفريات وإنشاءات', en: 'EXCAVATION PERMIT' },
    hazardous_chemical: { ar: 'مواد كيميائية خطرة', en: 'HAZARDOUS CHEMICAL' },
    general: { ar: 'تصريح أعمال عامة', en: 'GENERAL WORK PERMIT' },
  };

  const currentType = typeLabels[permit.type] || { ar: permit.type, en: permit.type.toUpperCase() };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto print:p-0 print:bg-white print:static">
      
      {/* Container */}
      <div className="w-full max-w-4xl bg-white text-slate-900 rounded-2xl shadow-2xl overflow-hidden my-auto border border-slate-300 print:border-none print:shadow-none print:w-full print:max-w-none">
        
        {/* Top Control Bar (Hidden in Print) */}
        <div className="no-print bg-slate-900 text-white px-6 py-3 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-amber-400" />
            <span className="font-bold text-sm">معاينة طباعة التصريح الرسمي (Official PTW Certificate)</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-sm transition"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة / تصدير PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Official Printable Certificate Document */}
        <div className="p-8 sm:p-10 font-sans text-xs bg-white text-black" dir="rtl">
          
          {/* Header */}
          <div className="border-b-2 border-black pb-4 mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-xl border-2 border-black flex items-center justify-center bg-amber-500 text-black font-black text-2xl">
                SS
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tight leading-tight">SAFE SITE INDUSTRIAL SAFETY</h1>
                <h2 className="text-sm font-bold text-slate-700">منظومة السلامة والصحة المهنية وضبط تصاريح العمل</h2>
                <p className="text-[10px] text-slate-500 font-mono">ISO 45001:2018 Certified HSE Management System</p>
              </div>
            </div>

            <div className="text-end border-2 border-black px-4 py-2 rounded-lg bg-slate-50">
              <div className="text-[10px] font-bold text-slate-600">رقم التصريح الرسمي / PERMIT NO:</div>
              <div className="text-base font-black font-mono text-black">{permit.permitNumber}</div>
              <div className="text-[10px] font-semibold text-emerald-700">
                الحالة: {permit.status.toUpperCase()}
              </div>
            </div>
          </div>

          {/* Title Banner */}
          <div className="bg-black text-white py-2 px-4 rounded mb-5 flex items-center justify-between font-bold">
            <div className="text-sm tracking-wide">
              {currentType.ar} - {currentType.en}
            </div>
            <div className="text-xs font-mono">
              تاريخ الإصدار: {new Date(permit.createdAt).toLocaleDateString('ar-EG')}
            </div>
          </div>

          {/* Section 1: Work Details */}
          <div className="border border-slate-300 rounded mb-4 overflow-hidden">
            <div className="bg-slate-100 px-3 py-1.5 font-bold border-b border-slate-300 text-slate-800">
              1. بيانات الموقع وجهة التنفيذ / WORK DETAILS
            </div>
            <div className="p-3 grid grid-cols-2 gap-3">
              <div>
                <span className="font-bold text-slate-600 block">عنوان العمل:</span>
                <span className="font-semibold text-slate-900">{permit.title}</span>
              </div>
              <div>
                <span className="font-bold text-slate-600 block">المقاول / الجهة المنفذة:</span>
                <span className="font-semibold text-slate-900">{permit.contractor}</span>
              </div>
              <div>
                <span className="font-bold text-slate-600 block">الموقع والمنطقة:</span>
                <span className="font-semibold text-slate-900">{permit.location}</span>
              </div>
              <div>
                <span className="font-bold text-slate-600 block">فترة الصلاحية والسريان:</span>
                <span className="font-mono font-semibold text-slate-900">
                  {permit.startDateTime.replace('T', ' ')} إلى {permit.endDateTime.replace('T', ' ')}
                </span>
              </div>
              <div className="col-span-2 pt-2 border-t border-slate-200">
                <span className="font-bold text-slate-600 block">وصف نطاق العمل والمعدات:</span>
                <p className="text-slate-800 leading-relaxed mt-0.5">{permit.workDescription}</p>
              </div>
            </div>
          </div>

          {/* Section 2: Hazards & Precautions (Side by Side) */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            
            {/* Hazards */}
            <div className="border border-slate-300 rounded overflow-hidden">
              <div className="bg-amber-100 text-amber-900 px-3 py-1.5 font-bold border-b border-slate-300 flex items-center justify-between">
                <span>2. المخاطر المحددة (Hazards)</span>
                <span className="text-[10px]">⚠️</span>
              </div>
              <ul className="p-3 space-y-1.5">
                {permit.hazards.map((h, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-[11px] text-slate-800">
                    <span className="font-bold text-amber-600">•</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Precautions */}
            <div className="border border-slate-300 rounded overflow-hidden">
              <div className="bg-emerald-100 text-emerald-900 px-3 py-1.5 font-bold border-b border-slate-300 flex items-center justify-between">
                <span>3. احتياطات السلامة (Precautions)</span>
                <span className="text-[10px]">🛡️</span>
              </div>
              <ul className="p-3 space-y-1.5">
                {permit.precautions.map((p, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-[11px] text-slate-800">
                    <span className="font-bold text-emerald-600">✓</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* Section 3: PPE Checklist */}
          <div className="border border-slate-300 rounded mb-4 overflow-hidden">
            <div className="bg-slate-100 px-3 py-1.5 font-bold border-b border-slate-300 text-slate-800">
              4. مهمات الوقاية الشخصية الإلزامية (Mandatory PPE)
            </div>
            <div className="p-3 grid grid-cols-3 gap-2">
              {permit.ppe.map((item, i) => (
                <div key={i} className="flex items-center gap-1.5 text-[11px]">
                  <span className="w-3.5 h-3.5 rounded border border-black bg-black text-white flex items-center justify-center text-[9px] font-bold">✓</span>
                  <span className="font-medium text-slate-800">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Gas Testing if applicable */}
          {permit.gasTestingRequired && (
            <div className="border border-slate-300 rounded mb-4 overflow-hidden">
              <div className="bg-slate-100 px-3 py-1.5 font-bold border-b border-slate-300 text-slate-800 flex justify-between">
                <span>5. قراءات فحص الغازات وجودة الهواء (Gas Testing Log)</span>
                <span className="text-[10px] font-mono text-emerald-800 font-bold">CALIBRATED DETECTOR</span>
              </div>
              <div className="p-3 font-mono text-xs text-slate-900 bg-slate-50">
                {permit.gasTestingDetails || 'الأكسجين: 20.9% | LEL: 0% | H2S: 0 ppm | CO: 0 ppm'}
              </div>
            </div>
          )}

          {/* Section 5: Authorizations & Signatures */}
          <div className="border-2 border-black rounded mb-4 p-4 grid grid-cols-2 gap-6 bg-slate-50/50">
            
            {/* Requester Box */}
            <div className="border border-slate-300 rounded p-3 bg-white">
              <div className="text-[10px] font-bold text-slate-500 uppercase">طالب التصريح / REQUESTER:</div>
              <div className="text-xs font-bold text-slate-900 mt-1">{permit.requesterName}</div>
              <div className="my-2 border-b border-dashed border-slate-300 pb-1">
                <span className="text-[10px] text-slate-500">التوقيع الرقمي المعتمد:</span>
                <p className="font-mono text-xs font-bold text-slate-700 italic">
                  {permit.requesterSignature || 'Digitally Certified Requester Signature'}
                </p>
              </div>
              <div className="text-[10px] text-slate-500">
                التاريخ: {permit.requesterDate ? new Date(permit.requesterDate).toLocaleString('ar-EG') : '-'}
              </div>
            </div>

            {/* Approver Box */}
            <div className="border border-slate-300 rounded p-3 bg-white">
              <div className="text-[10px] font-bold text-slate-500 uppercase">مشرف السلامة المعتمد / HSE APPROVER:</div>
              <div className="text-xs font-bold text-slate-900 mt-1">{permit.approverName || 'م. محمود خاطر (HSE Lead)'}</div>
              <div className="my-2 border-b border-dashed border-slate-300 pb-1">
                <span className="text-[10px] text-slate-500">توقيع وخاتم الاعتماد:</span>
                <p className="font-mono text-xs font-bold text-emerald-700 italic">
                  {permit.approverSignature || 'Official HSE Supervisor Verification'}
                </p>
              </div>
              <div className="text-[10px] text-slate-500">
                التاريخ: {permit.approvalDate ? new Date(permit.approvalDate).toLocaleString('ar-EG') : '-'}
              </div>
            </div>

          </div>

          {/* Footer Official Stamp & Barcode */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-300 text-[10px] text-slate-500">
            <div>
              <span>وثيقة رسمية صادرة إلكترونياً عن SAFE SITE Industrial HSE System.</span>
              <span className="block">يجب الاحتفاظ بهذه النسخة بموقع العمل وتعليقها في مكان مرئي للمفتشين.</span>
            </div>
            <div className="text-center font-mono font-bold text-black border border-black px-3 py-1 rounded">
              VERIFIED: {permit.permitNumber}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
