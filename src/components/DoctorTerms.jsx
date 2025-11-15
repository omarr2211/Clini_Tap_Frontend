import React from 'react';
import { FileText, AlertTriangle, Scale, Phone, Mail, Calendar, UserCheck } from 'lucide-react';

const DoctorTerms = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-12" dir="rtl">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="bg-gradient-to-br from-[#135052] to-[#ACC7C1] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
            <UserCheck className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-[#135052] to-[#ACC7C1] bg-clip-text text-transparent">
            بنود الاتفاق بين الطبيب وشركة كلينتاب
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            الشروط والأحكام الخاصة بمقدمي الخدمات الطبية
          </p>
          <p className="text-sm text-gray-500 mt-4">
            آخر تحديث: يناير 2025
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="h-2 w-full bg-gradient-to-r from-[#135052] to-[#ACC7C1]" />
          <div className="p-8 space-y-8">
            
            {/* المستندات والشهادات */}
            <section>
              <div className="flex items-center space-x-3 mb-4">
                <FileText className="w-6 h-6 text-[#135052]" />
                <h2 className="text-2xl font-bold text-[#135052]">المستندات والشهادات</h2>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-gray-700">
                  بعد توقيع مقدم الخدمة الطبية على هذا الطلب يلتزم بإبراز كافة المستندات التي سيتم طلبها من قبل الشركة والتي تثبت ممارسته للمهنة.
                </p>
                <p className="text-gray-700 mt-3">
                  يقر ويتعهد الطبيب أنه حاصل على كافة الشهادات والتصاريح والتراخيص اللازمة لمزاولة المهنة التي يقوم بتقديمها لعملاء شركة كلينتاب للرعاية الصحية.
                </p>
              </div>
            </section>

            {/* النسبة المالية */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">النسبة المالية</h2>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-gray-700 font-semibold">
                  يتفق الطبيب وشركة كلينتاب على أن نسبة شركة كلينتاب من إجمالي قيمة الخدمة الطبية المقدمة هي 35٪ من إجمالي قيمة الخدمة الطبية المقدمة للمريض.
                </p>
              </div>
            </section>

            {/* التقرير الطبي */}
            <section>
              <div className="flex items-center space-x-3 mb-4">
                <Calendar className="w-6 h-6 text-[#135052]" />
                <h2 className="text-2xl font-bold text-[#135052]">التقرير الطبي</h2>
              </div>
              <div className="space-y-4">
                <p className="text-gray-700">
                  بعد انتهاء الخدمة الطبية، يلتزم الطبيب بإرسال تقرير مفصل بحالة المريض، بالإضافة للأدوية والتحاليل والأشعات التي يحتاجها المريض لإتمام التشخيص.
                </p>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-gray-700 font-semibold">
                    في حالة وجود حالة طوارئ أو احتياج المريض للنقل إلى مستشفى، يجب إضافتها في تقرير المريض وإرسالها للشركة في أسرع وقت ممكن.
                  </p>
                </div>
              </div>
            </section>

            {/* الأسعار والخصومات */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">الأسعار والخصومات</h2>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>يلتزم الطبيب بأسعار شركة كلينتاب، كما يلتزم باتفاقات الشركة مع العملاء.</li>
                <li>يحق للشركة عمل خصومات للعملاء وإجراء عروض وتخفيضات في أسعار الخدمات.</li>
                <li>يحق لشركة كلينتاب تعديل أسعار الخدمات في أي وقت وفق تقديرها خلال فترة التعاقد، مع إخطار المقدم بالتغيير في الأسعار.</li>
              </ul>
            </section>

            {/* تحصيل المستحقات */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">تحصيل المستحقات</h2>
              <div className="space-y-4">
                <p className="text-gray-700">
                  يقر ويفوض مقدم الخدمة الطبية شركة كلينتاب في تحصيل قيمة جميع الخدمات الطبية المقدمة حسب رغبة المريض في طريقة الدفع المناسبة له أو في حالة التعاقدات.
                </p>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-gray-700 font-semibold">
                    يلتزم مقدم الخدمة الطبية بدفع مستحقات الشركة خلال أسبوع من تقديم الخدمة الطبية للمريض عن طريق حوالة بنكية أو المحافظ الإلكترونية أو خدمات المحافظ الإلكترونية لشركات الاتصالات.
                  </p>
                </div>
              </div>
            </section>

            {/* طرق الدفع */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">طرق الدفع</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">الدفع غير النقدي</h3>
                  <p className="text-gray-700 text-sm">
                    في حالات الدفع غير النقدي، فإن الشركة تلتزم بتحويل مبلغ الخدمة إلى مقدم الخدمة الطبية، مخصومًا منه أي مستحقات للشركة لدى المقدم لم يتم سدادها حتى تاريخ تقديم الخدمة.
                  </p>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">التعاقدات مع الشركات</h3>
                  <p className="text-gray-700 text-sm">
                    في حالات التعاقد مع شركات التأمين والشركات الأخرى، فإن مستحقات المقدم يتم تحويلها بعد دفع الشركة المتعاقدة لقيمة الخدمة، ويلتزم الطبيب بإرسال والاحتفاظ بما يثبت تقديمه لخدمة طبية لمرضى الشركات المتعاقدة مع كلينتاب.
                  </p>
                </div>
              </div>
            </section>

            {/* قواعد التعامل مع المرضى */}
            <section>
              <div className="flex items-center space-x-3 mb-4">
                <AlertTriangle className="w-6 h-6 text-[#b45309]" />
                <h2 className="text-2xl font-bold text-[#135052]">قواعد التعامل مع المرضى</h2>
              </div>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-gray-700 font-semibold mb-3">
                  لا ينبغي لمقدم الخدمة الطبية أن يطالب المريض بطلب الخدمة من خلاله مباشرة بعد التعرف عليه بدلًا من التواصل مع كلينتاب.
                </p>
                <p className="text-gray-700">
                  في حالة حدوث ذلك يعتبر ذلك خرقًا للتعاقد ومخالفة للأعراف المهنية، ويحق للشركة إيقاف التعامل مع المقدم نهائيًا.
                </p>
              </div>
            </section>

            {/* استخدام البيانات */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">استخدام البيانات</h2>
              <div className="space-y-4">
                <p className="text-gray-700">
                  يحق لكلينتاب استخدام بيانات المقدم وتعديلها بغرض الدعاية اللازمة على قنواتها ومع شركائها.
                </p>
                <p className="text-gray-700">
                  لا يحق للمقدم مطالبة الشركة بعدم استخدام بياناته في حال انتهاء أو فسخ التعاقد لأي سبب.
                </p>
              </div>
            </section>

            {/* سرية البيانات */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">سرية بيانات المرضى</h2>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <p className="text-gray-700 mb-3">
                  يلتزم المقدم بالحفاظ على سرية بيانات المرضى أو صورهم أو حالتهم الصحية أو أي بيانات شخصية عن المريض أو أقاربه، ولا يجوز بأي شكل من الأشكال إفشاء أسرار المرضى أو معلومات عن حالتهم.
                </p>
                <p className="text-gray-700 font-semibold">
                  وفي حالة حدوث ذلك يكون المقدم مسؤولًا مسؤولية كاملة، ولا تستحق الشركة أي مسؤولية عن ذلك.
                </p>
              </div>
            </section>

            {/* المسؤولية الطبية */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">المسؤولية الطبية</h2>
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <p className="text-gray-700 font-semibold">
                  المقدم مسؤول مسؤولية طبية ومدنية وجنائية عن أي أضرار أو مضاعفات أو أعراض جانبية قد تحدث للمرضى نتيجة تقديم الخدمة الطبية.
                </p>
              </div>
            </section>

            {/* فسخ التعاقد */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">فسخ التعاقد</h2>
              <div className="space-y-4">
                <p className="text-gray-700">
                  يحق لشركة كلينتاب فسخ التعاقد دون إنذار أو إخطار في حالة استخدام المقدم أساليب غير سليمة بقصد الانتقاص من حقوق الشركة المالية.
                </p>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-gray-700">
                    هذا الاتفاق ساري لمدة سنة، ويُجدد تلقائيًا إذا لم يبلغ أحد الطرفين الآخر قبل انتهاء مدته، ويُسمح لكلا الطرفين إنهاء العقد في أي وقت.
                  </p>
                </div>
              </div>
            </section>

            {/* معلومات الاتصال */}
            <section className="bg-[#ACC7C1]/20 rounded-lg p-6">
              <h2 className="text-2xl font-bold text-[#135052] mb-4">معلومات الاتصال</h2>
              <p className="text-gray-700 mb-4">
                للاستفسارات حول هذه الشروط والأحكام، يرجى الاتصال بنا عبر:
              </p>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Phone className="w-5 h-5 text-[#135052]" />
                  <span className="text-gray-700">واتساب: 01044225388</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Mail className="w-5 h-5 text-[#135052]" />
                  <span className="text-gray-700">البريد الإلكتروني: doctors@clinitap.com</span>
                </div>
                <div className="flex items-start space-x-3">
                  <FileText className="w-5 h-5 text-[#135052] mt-0.5" />
                  <div className="text-gray-700">
                    <p>قسم شؤون الأطباء</p>
                    <p>كلينتاب للرعاية الصحية</p>
                    <p>جمهورية مصر العربية</p>
                    <p>القاهرة</p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorTerms;

