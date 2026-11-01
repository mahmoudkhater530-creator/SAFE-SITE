import React from 'react';
import { Printer, X } from 'lucide-react';
import { EquipmentDailyInspection } from '../../types';
import { EQUIPMENT_CARD_TEMPLATES } from '../../data/equipmentInspectionTemplates';

interface EquipmentInspectionPrintViewProps {
  inspection: EquipmentDailyInspection;
  onClose: () => void;
}

export const EquipmentInspectionPrintView: React.FC<EquipmentInspectionPrintViewProps> = ({
  inspection,
  onClose,
}) => {
  const template = EQUIPMENT_CARD_TEMPLATES[inspection.cardType] || {
    titleAr: 'كارت الفحص اليومي للمعدة',
    titleEn: 'Equipment Daily Inspection Card',
    category: 'heavy_machinery',
    icon: '🚜',
    fields: { operatorLabel: 'اسم المشغل', equipmentNoLabel: 'رقم المعدة' }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="w-full max-w-4xl bg-white text-slate-900 rounded-2xl shadow-2xl overflow-hidden my-auto border border-slate-300 print:border-none print:shadow-none print:w-full print:max-w-none">
        
        {/* Print controls bar */}
        <div className="no-print bg-slate-900 text-white px-6 py-3 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-amber-400" />
            <span className="font-bold text-sm">
              معاينة طباعة: {template.titleAr} ({inspection.equipmentNumber})
            </span>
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

        {/* Printable Official Document */}
        <div className="p-8 sm:p-10 font-sans text-xs bg-white text-black" dir="rtl">
          
          {/* Header */}
          <div className="border-b-2 border-black pb-4 mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-xl border-2 border-black flex items-center justify-center bg-amber-500 text-black font-black text-2xl">
                SS
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tight leading-tight">
                  SAFE SITE INDUSTRIAL HSE MANAGEMENT
                </h1>
                <h2 className="text-sm font-bold text-slate-800">
                  {template.titleAr} - {template.titleEn}
                </h2>
                <p className="text-[10px] text-slate-500 font-mono">
                  ISO 45001 & OSHA Heavy Machinery & Tool Daily Inspection Checklist
                </p>
              </div>
            </div>

            <div className="text-end border-2 border-black px-4 py-2 rounded-lg bg-slate-50">
              <div className="text-[10px] font-bold text-slate-600">رقم الكارت / CARD ID:</div>
              <div className="text-sm font-black font-mono text-black">{inspection.id.toUpperCase()}</div>
              <div className={`text-[11px] font-bold mt-0.5 ${
                inspection.finalDecision === 'operational' ? 'text-emerald-700' : 'text-rose-700'
              }`}>
                {inspection.finalDecision === 'operational' ? 'المعدة صالحة للتشغيل ✔' : 'غير صالحة للتشغيل ✖'}
              </div>
            </div>
          </div>

          {/* Meta Info Bar */}
          <div className="border border-slate-400 rounded-lg p-3 mb-4 grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-50">
            <div>
              <span className="font-bold text-slate-600 block">رقم / كود المعدة:</span>
              <span className="font-mono font-bold text-sm text-black">{inspection.equipmentNumber}</span>
            </div>
            {inspection.equipmentType && (
              <div>
                <span className="font-bold text-slate-600 block">نوع المعدة:</span>
                <span className="font-semibold text-black">{inspection.equipmentType}</span>
              </div>
            )}
            <div>
              <span className="font-bold text-slate-600 block">القسم / الموقع:</span>
              <span className="font-semibold text-black">{inspection.departmentOrLocation}</span>
            </div>
            <div>
              <span className="font-bold text-slate-600 block">التاريخ:</span>
              <span className="font-mono font-semibold text-black">{inspection.date}</span>
            </div>
            <div>
              <span className="font-bold text-slate-600 block">اسم السائق / المشغل:</span>
              <span className="font-semibold text-black">{inspection.operatorName}</span>
            </div>
            {inspection.hourMeter && (
              <div>
                <span className="font-bold text-slate-600 block">عداد التشغيل:</span>
                <span className="font-mono font-semibold text-black">{inspection.hourMeter}</span>
              </div>
            )}
          </div>

          {/* Checklist Table */}
          <div className="border border-black rounded mb-4 overflow-hidden">
            <div className="bg-slate-100 px-3 py-1.5 font-bold border-b border-black text-slate-900">
              {inspection.cardType === 'crane' ? 'فحص قبل التشغيل' : 'بنود الفحص اليومي للمعدة / الأداة'}
            </div>
            <table className="w-full text-start border-collapse text-[11px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-300">
                  <th className="py-1 px-2 border-e border-slate-300 w-8 text-center">#</th>
                  <th className="py-1 px-2 border-e border-slate-300 text-start">البند</th>
                  <th className="py-1 px-2 border-e border-slate-300 w-16 text-center">سليم ✔</th>
                  <th className="py-1 px-2 border-e border-slate-300 w-20 text-center">غير سليم ✖</th>
                  <th className="py-1 px-2 text-start">ملاحظات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {inspection.items.map((it, idx) => (
                  <tr key={it.id} className={it.status === 'not_ok' ? 'bg-rose-50 font-bold' : ''}>
                    <td className="py-1 px-2 border-e border-slate-300 text-center font-mono">{idx + 1}</td>
                    <td className="py-1 px-2 border-e border-slate-300 font-medium">{it.label}</td>
                    <td className="py-1 px-2 border-e border-slate-300 text-center font-bold text-emerald-700">
                      {it.status === 'ok' ? '✔' : ''}
                    </td>
                    <td className="py-1 px-2 border-e border-slate-300 text-center font-bold text-rose-700">
                      {it.status === 'not_ok' ? '✖' : ''}
                    </td>
                    <td className="py-1 px-2 text-slate-700">{it.notes || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Additional Lifting Equipment Section for Crane */}
          {inspection.liftingEquipmentItems && inspection.liftingEquipmentItems.length > 0 && (
            <div className="border border-black rounded mb-4 overflow-hidden">
              <div className="bg-amber-100 px-3 py-1.5 font-bold border-b border-black text-amber-950">
                فحص معدات وأدوات الرفع (Rigging Equipment)
              </div>
              <table className="w-full text-start border-collapse text-[11px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-300">
                    <th className="py-1 px-2 border-e border-slate-300 w-8 text-center">#</th>
                    <th className="py-1 px-2 border-e border-slate-300 text-start">البند</th>
                    <th className="py-1 px-2 border-e border-slate-300 w-16 text-center">سليم ✔</th>
                    <th className="py-1 px-2 border-e border-slate-300 w-20 text-center">غير سليم ✖</th>
                    <th className="py-1 px-2 text-start">ملاحظات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {inspection.liftingEquipmentItems.map((it, idx) => (
                    <tr key={it.id} className={it.status === 'not_ok' ? 'bg-rose-50 font-bold' : ''}>
                      <td className="py-1 px-2 border-e border-slate-300 text-center font-mono">{idx + 1}</td>
                      <td className="py-1 px-2 border-e border-slate-300 font-medium">{it.label}</td>
                      <td className="py-1 px-2 border-e border-slate-300 text-center font-bold text-emerald-700">
                        {it.status === 'ok' ? '✔' : ''}
                      </td>
                      <td className="py-1 px-2 border-e border-slate-300 text-center font-bold text-rose-700">
                        {it.status === 'not_ok' ? '✖' : ''}
                      </td>
                      <td className="py-1 px-2 text-slate-700">{it.notes || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Additional Motion Tests for Manlift */}
          {inspection.operationalTestItems && inspection.operationalTestItems.length > 0 && (
            <div className="border border-black rounded mb-4 overflow-hidden">
              <div className="bg-purple-100 px-3 py-1.5 font-bold border-b border-black text-purple-950">
                رابعاً: اختبار التشغيل والحركة (Operational & Motion Tests)
              </div>
              <table className="w-full text-start border-collapse text-[11px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-300">
                    <th className="py-1 px-2 border-e border-slate-300 w-8 text-center">#</th>
                    <th className="py-1 px-2 border-e border-slate-300 text-start">بند اختبار التشغيل</th>
                    <th className="py-1 px-2 border-e border-slate-300 w-16 text-center">سليم ✔</th>
                    <th className="py-1 px-2 border-e border-slate-300 w-20 text-center">غير سليم ✖</th>
                    <th className="py-1 px-2 text-start">ملاحظات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {inspection.operationalTestItems.map((it, idx) => (
                    <tr key={it.id} className={it.status === 'not_ok' ? 'bg-rose-50 font-bold' : ''}>
                      <td className="py-1 px-2 border-e border-slate-300 text-center font-mono">{idx + 1}</td>
                      <td className="py-1 px-2 border-e border-slate-300 font-medium">{it.label}</td>
                      <td className="py-1 px-2 border-e border-slate-300 text-center font-bold text-emerald-700">
                        {it.status === 'ok' ? '✔' : ''}
                      </td>
                      <td className="py-1 px-2 border-e border-slate-300 text-center font-bold text-rose-700">
                        {it.status === 'not_ok' ? '✖' : ''}
                      </td>
                      <td className="py-1 px-2 text-slate-700">{it.notes || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Notes and Final Decision */}
          <div className="border border-slate-400 rounded p-3 mb-4 bg-slate-50">
            <span className="font-bold text-slate-700 block mb-0.5">ملاحظات الأعطال والإجراءات التصحيحية:</span>
            <p className="text-slate-900 leading-relaxed min-h-[30px]">
              {inspection.notes || 'تم فحص جميع البنود والمعدة مطابقة للاشتراطات الفنية والسلامة.'}
            </p>
          </div>

          {/* Final Decision Box */}
          <div className="border-2 border-black p-3 rounded mb-4 flex items-center justify-between bg-white">
            <div className="font-bold text-sm">
              القرار النهائي:
              <span className={`ms-2 px-3 py-1 rounded border ${
                inspection.finalDecision === 'operational'
                  ? 'bg-emerald-100 text-emerald-900 border-emerald-500'
                  : 'bg-rose-100 text-rose-900 border-rose-500'
              }`}>
                {inspection.finalDecision === 'operational'
                  ? '☐ المعدة صالحة للتشغيل والعمل الآمن'
                  : '☒ المعدة غير صالحة للتشغيل ويمنع استخدامها حتى الإصلاح'}
              </span>
            </div>
            <div className="font-mono text-xs font-bold text-slate-600">
              STAMP & APPROVAL
            </div>
          </div>

          {/* Signatures */}
          <div className="grid grid-cols-2 gap-6 pt-4 border-t-2 border-black text-xs">
            <div className="border border-slate-300 rounded p-3 text-center">
              <span className="font-bold text-slate-600 block mb-1">اسم المشغل / الفاحص:</span>
              <span className="font-bold text-black">{inspection.operatorName}</span>
              <div className="mt-3 pt-2 border-t border-dashed border-slate-300 font-mono italic text-slate-700">
                التوقيع: {inspection.operatorSignature || 'Certified Operator Signature'}
              </div>
            </div>

            <div className="border border-slate-300 rounded p-3 text-center">
              <span className="font-bold text-slate-600 block mb-1">اسم مشرف السلامة / المعتمد:</span>
              <span className="font-bold text-black">{inspection.supervisorName || 'م. محمود خاطر'}</span>
              <div className="mt-3 pt-2 border-t border-dashed border-slate-300 font-mono italic text-emerald-800">
                التوقيع والخاتم: {inspection.supervisorSignature || 'Certified HSE Supervisor'}
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
