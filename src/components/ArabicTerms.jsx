import React from 'react';
import { FileText, AlertTriangle, Scale, Phone, Mail, Calendar } from 'lucide-react';

const ArabicTerms = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-12" dir="rtl">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="bg-gradient-to-br from-[#135052] to-[#ACC7C1] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
            <Scale className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-[#135052] to-[#ACC7C1] bg-clip-text text-transparent">
            الشروط والأحكام لمستخدمي موقع كلينتاب (Clinitap)
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            يرجى قراءة هذه الشروط بعناية قبل استخدام خدماتنا الطبية المنزلية
          </p>
          <p className="text-sm text-gray-500 mt-4">
            آخر تحديث: يناير 2025
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="h-2 w-full bg-gradient-to-r from-[#135052] to-[#ACC7C1]" />
          <div className="p-8 space-y-8">
            
            {/* التعريفات */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">أولًا: التعريفات</h2>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li><strong>الشركة:</strong> شركة كلينتاب للرعاية الصحية ذ.م.م، ومقرها بجمهورية مصر العربية، المالكة والمشغلة للمنصة الإلكترونية.</li>
                <li><strong>المستخدم/العميل:</strong> أي شخص طبيعي يستخدم المنصة الإلكترونية لحجز خدمات طبية منزلية سواء لنفسه أو لغيره.</li>
                <li><strong>الطبيب/مقدم الخدمة:</strong> كل طبيب أو مقدم رعاية صحية متعاقد مع الشركة لتقديم خدمات طبية منزلية.</li>
              </ul>
            </section>

            {/* نطاق الخدمة */}
            <section>
              <div className="flex items-center space-x-3 mb-4">
                <FileText className="w-6 h-6 text-[#135052]" />
                <h2 className="text-2xl font-bold text-[#135052]">ثانيًا: نطاق الخدمة</h2>
              </div>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>الشركة تعمل كوسيط تقني لتنظيم وتسهيل التواصل بين العملاء والأطباء.</li>
                <li>الشركة لا تقدم تشخيصًا أو علاجًا طبيًا، ولا تعتبر منشأة طبية أو مستشفى.</li>
                <li>كافة القرارات الطبية والتشخيص والعلاج تقع على عاتق الطبيب وحده.</li>
              </ul>
            </section>

            {/* شروط استخدام المنصة */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">ثالثًا: شروط استخدام المنصة</h2>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>يشترط في المستخدم أن يكون بالغًا سن الرشد القانوني (18 سنة) أو يستخدم الخدمة بموافقة ولي أمره.</li>
                <li>يلتزم المستخدم بتقديم بيانات صحيحة ودقيقة عند التسجيل والحجز.</li>
                <li>يحظر استخدام المنصة في أي أنشطة غير قانونية أو مخالفة للنظام العام أو الآداب وفقًا للقانون المصري.</li>
              </ul>
            </section>

            {/* الحجز للغير */}
            <section>
              <div className="flex items-center space-x-3 mb-4">
                <Calendar className="w-6 h-6 text-[#135052]" />
                <h2 className="text-2xl font-bold text-[#135052]">رابعًا: الحجز للغير</h2>
              </div>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>إذا قام المستخدم بحجز خدمة طبية لشخص آخر (مثل أحد الوالدين أو الأقارب)، فإنه يقر بحصوله على موافقة المريض أو وليه الشرعي.</li>
                <li>يتحمل المستخدم كامل المسؤولية القانونية والمالية تجاه هذا الحجز.</li>
                <li>تبرأ ذمة الشركة من أي نزاع قد ينشأ بين المريض والمستخدم الذي قام بالحجز.</li>
              </ul>
            </section>

            {/* الأسعار والدفع */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">خامسًا: الأسعار والدفع</h2>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>الأسعار المعلنة على المنصة نهائية وملزمة للمستخدم ولا يجوز التفاوض بشأنها بعد تأكيد الحجز.</li>
                <li>يلتزم المستخدم بسداد قيمة الخدمة كاملة وفقًا لطريقة الدفع المختارة (نقدًا أو إلكترونيًا).</li>
                <li>يعتبر وصول الطبيب إلى العنوان المحدد قرينة قانونية على تنفيذ الخدمة، ويلتزم المستخدم بدفع المقابل المتفق عليه.</li>
              </ul>
            </section>

            {/* الدفع الإلكتروني */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">سادسًا: الدفع الإلكتروني</h2>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>يتم الدفع عبر بوابات دفع إلكترونية معتمدة (Visa – Mastercard – محافظ إلكترونية).</li>
                <li>يتم خصم المبلغ عند تأكيد الحجز، ولا يتم إرسال الطبيب إلا بعد إتمام الدفع بنجاح، إلا إذا نصت الشركة على خلاف ذلك.</li>
                <li>المبالغ غير قابلة للاسترداد نقدًا إلا في حالة إلغاء الخدمة من جانب الشركة أو الطبيب، ويضاف المبلغ كرصيد للعميل في حسابه على المنصة.</li>
                <li>في حال قيام العميل برفع نزاع بنكي (Chargeback) غير مبرر بعد تنفيذ الخدمة، يحق للشركة تعليق حساب العميل نهائيًا والمطالبة القضائية بكامل المبالغ محل النزاع.</li>
              </ul>
            </section>

            {/* سياسة الإلغاء */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">سابعًا: سياسة الإلغاء</h2>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>إلغاء قبل 6 ساعات أو أكثر من موعد الزيارة: استرداد كامل.</li>
                <li>إلغاء قبل ساعة واحدة: خصم 50% من قيمة الخدمة.</li>
                <li>إلغاء قبل نصف ساعة أو أقل: خصم 75%.</li>
                <li>إلغاء بعد وصول الطبيب أو بعد الموعد: خصم 100%.</li>
                <li>إذا ألغت الشركة أو الطبيب الزيارة، يحق للعميل استرداد المبلغ كاملًا أو إعادة جدولة الخدمة دون تكلفة إضافية.</li>
              </ul>
            </section>

            {/* مسؤوليات الشركة */}
            <section>
              <div className="flex items-center space-x-3 mb-4">
                <AlertTriangle className="w-6 h-6 text-[#b45309]" />
                <h2 className="text-2xl font-bold text-[#135052]">ثامنًا: مسؤوليات الشركة</h2>
              </div>
              <div className="bg-[#ACC7C1]/20 border border-[#ACC7C1] rounded-lg p-4">
                <p className="text-gray-700 mb-4">
                  <strong>الشركة غير مسؤولة عن:</strong>
                </p>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>أي أخطاء أو مضاعفات طبية أو قرارات علاجية.</li>
                  <li>التعامل المباشر بين الطبيب والمريض خارج المنصة.</li>
                  <li>أي فقد أو تسريب للبيانات نتيجة قوة قاهرة أو ظروف خارجة عن الإرادة.</li>
                </ul>
              </div>
            </section>

            {/* مسؤوليات المستخدم */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">تاسعًا: مسؤوليات المستخدم</h2>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>تزويد الطبيب بجميع المعلومات الطبية الصحيحة عن الحالة.</li>
                <li>الالتزام بحسن السلوك وعدم الإساءة للطبيب بأي صورة.</li>
                <li>ضمان بيئة آمنة وصالحة للطبيب أثناء أداء عمله.</li>
                <li>سداد كافة المستحقات المالية دون تأخير أو مماطلة.</li>
              </ul>
            </section>

            {/* التعويض */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">عاشرًا: التعويض</h2>
              <p className="text-gray-700 mb-4">
                يلتزم العميل قانونًا بتعويض الشركة والطبيب عن أي أضرار أو دعاوى أو خسائر ناشئة عن:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>إساءة استخدام المنصة.</li>
                <li>تقديم بيانات مضللة أو غير صحيحة.</li>
                <li>رفض الدفع أو التلاعب في الأسعار.</li>
                <li>أي مطالبات من المريض في حالة قيام العميل بالحجز نيابة عنه.</li>
              </ul>
            </section>

            {/* حماية البيانات */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">حادي عشر: حماية البيانات</h2>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>تلتزم الشركة وفقًا لقانون حماية البيانات المصري بالحفاظ على سرية بيانات المستخدمين وعدم الإفصاح عنها إلا بقدر ما يلزم لتقديم الخدمة.</li>
                <li>قد تستخدم الشركة بيانات العملاء في إعداد إحصاءات وتقارير لأغراض تحسين الخدمة دون الكشف عن الهوية.</li>
              </ul>
            </section>

            {/* القوة القاهرة */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">ثاني عشر: القوة القاهرة</h2>
              <p className="text-gray-700">
                لا تتحمل الشركة أي مسؤولية عن التأخير أو الإلغاء الناتج عن ظروف قهرية مثل انقطاع الكهرباء أو الإنترنت أو الكوارث الطبيعية أو الظروف الطارئة القاهرة.
              </p>
            </section>

            {/* القانون والاختصاص القضائي */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">ثالث عشر: القانون والاختصاص القضائي</h2>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>تخضع هذه الشروط والأحكام لقوانين جمهورية مصر العربية.</li>
                <li>ينعقد الاختصاص الحصري في أي نزاع يتعلق بهذه الشروط لمحاكم جمهورية مصر العربية.</li>
              </ul>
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
                  <span className="text-gray-700">البريد الإلكتروني: info@clinitap.com</span>
                </div>
                <div className="flex items-start space-x-3">
                  <FileText className="w-5 h-5 text-[#135052] mt-0.5" />
                  <div className="text-gray-700">
                    <p>القسم القانوني</p>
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

export default ArabicTerms;

