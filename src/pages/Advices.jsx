import React, { useEffect, useMemo, useState } from 'react';
import { Heart, Shield, Activity, AlertTriangle, Smile, Zap, Sun, Moon, Thermometer, Leaf, Coffee, GlassWater, Search, Star, StarOff, Share2, Filter, Stethoscope, Droplets, Eye, Brain, Pill } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const Advices = () => {
  const { t, ready } = useTranslation();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem('savedTips') || '[]'));
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  
  // Update category when translations are ready
  useEffect(() => {
    if (ready) {
      setCategory(t('all'));
    }
  }, [ready, t]);
  
  const tips = [
    {
      title: t('dailyHydration'),
      icon: <Heart className="w-5 h-5" />,
      content: t('dailyHydrationContent'),
      category: t('lifestyle')
    },
    {
      title: t('balancedMovement'),
      icon: <Activity className="w-5 h-5" />,
      content: t('balancedMovementContent'),
      category: t('fitness')
    },
    {
      title: t('sleepHygiene'),
      icon: <Shield className="w-5 h-5" />,
      content: t('sleepHygieneContent'),
      category: t('sleep')
    },
    {
      title: t('stressFirstAid'),
      icon: <AlertTriangle className="w-5 h-5" />,
      content: t('stressFirstAidContent'),
      category: t('mental')
    },
    {
      title: t('smartNutrition'),
      icon: <Zap className="w-5 h-5" />,
      content: t('smartNutritionContent'),
      category: t('nutrition')
    },
    {
      title: t('socialHealth'),
      icon: <Smile className="w-5 h-5" />,
      content: t('socialHealthContent'),
      category: t('lifestyle')
    },
    {
      title: t('morningSunlight'),
      icon: <Sun className="w-5 h-5" />,
      content: t('morningSunlightContent'),
      category: t('sleep')
    },
    {
      title: t('eveningWindDown'),
      icon: <Moon className="w-5 h-5" />,
      content: t('eveningWindDownContent'),
      category: t('sleep')
    },
    {
      title: t('roomTemperature'),
      icon: <Thermometer className="w-5 h-5" />,
      content: t('roomTemperatureContent'),
      category: t('sleep')
    },
    {
      title: t('fiberFirst'),
      icon: <Leaf className="w-5 h-5" />,
      content: t('fiberFirstContent'),
      category: t('nutrition')
    },
    {
      title: t('smartCaffeine'),
      icon: <Coffee className="w-5 h-5" />,
      content: t('smartCaffeineContent'),
      category: t('nutrition')
    },
    {
      title: t('electrolyteCheck'),
      icon: <GlassWater className="w-5 h-5" />,
      content: t('electrolyteCheckContent'),
      category: t('fitness')
    },
    {
      title: t('eyeRule202020'),
      icon: <Activity className="w-5 h-5" />,
      content: t('eyeRule202020Content'),
      category: t('lifestyle')
    },
    {
      title: t('postureMicroBreaks'),
      icon: <Activity className="w-5 h-5" />,
      content: t('postureMicroBreaksContent'),
      category: t('fitness')
    },
    {
      title: t('sunscreenHabit'),
      icon: <Shield className="w-5 h-5" />,
      content: t('sunscreenHabitContent'),
      category: t('lifestyle')
    },
    {
      title: t('handHygiene'),
      icon: <Shield className="w-5 h-5" />,
      content: t('handHygieneContent'),
      category: t('lifestyle')
    },
    {
      title: t('platePortions'),
      icon: <Leaf className="w-5 h-5" />,
      content: t('platePortionsContent'),
      category: t('nutrition')
    },
    {
      title: t('proteinPerMeal'),
      icon: <Zap className="w-5 h-5" />,
      content: t('proteinPerMealContent'),
      category: t('nutrition')
    },
    {
      title: t('saltAwareness'),
      icon: <Thermometer className="w-5 h-5" />,
      content: t('saltAwarenessContent'),
      category: t('nutrition')
    },
    {
      title: t('medicationChecklist'),
      icon: <Heart className="w-5 h-5" />,
      content: t('medicationChecklistContent'),
      category: t('lifestyle')
    },
    {
      title: t('vaccinationUpdate'),
      icon: <Shield className="w-5 h-5" />,
      content: t('vaccinationUpdateContent'),
      category: t('lifestyle')
    },
    {
      title: t('mindfulMinute'),
      icon: <Smile className="w-5 h-5" />,
      content: t('mindfulMinuteContent'),
      category: t('mental')
    },
    {
      title: t('preMealWater'),
      icon: <GlassWater className="w-5 h-5" />,
      content: t('preMealWaterContent'),
      category: t('nutrition')
    },
    {
      title: t('stepGoal'),
      icon: <Activity className="w-5 h-5" />,
      content: t('stepGoalContent'),
      category: t('fitness')
    },
     // First Aid Advice Cards
     {
       title: t('minorCutsScrapes'),
       icon: <Stethoscope className="w-5 h-5" />,
       content: t('minorCutsScrapesContent'),
       category: t('firstAid')
     },
     {
       title: t('nosebleedFirstAid'),
       icon: <Droplets className="w-5 h-5" />,
       content: t('nosebleedFirstAidContent'),
       category: t('firstAid')
     },
     {
       title: t('eyeInjuryResponse'),
       icon: <Eye className="w-5 h-5" />,
       content: t('eyeInjuryResponseContent'),
       category: t('firstAid')
     },
     {
       title: t('headInjurySigns'),
       icon: <Brain className="w-5 h-5" />,
       content: t('headInjurySignsContent'),
       category: t('firstAid')
     },
     {
       title: t('sprainTreatment'),
       icon: <Activity className="w-5 h-5" />,
       content: t('sprainTreatmentContent'),
       category: t('firstAid')
     },
     {
       title: t('burnFirstAid'),
       icon: <Thermometer className="w-5 h-5" />,
       content: t('burnFirstAidContent'),
       category: t('firstAid')
     },
     {
       title: t('chokingResponse'),
       icon: <AlertTriangle className="w-5 h-5" />,
       content: t('chokingResponseContent'),
       category: t('firstAid')
     },
     {
       title: t('allergicReaction'),
       icon: <Pill className="w-5 h-5" />,
       content: t('allergicReactionContent'),
       category: t('firstAid')
     },
     {
       title: t('heatExhaustion'),
       icon: <Thermometer className="w-5 h-5" />,
       content: t('heatExhaustionContent'),
       category: t('firstAid')
     },
     {
       title: t('hypothermiaSigns'),
       icon: <Thermometer className="w-5 h-5" />,
       content: t('hypothermiaSignsContent'),
       category: t('firstAid')
     },
     {
       title: t('seizureSafety'),
       icon: <Brain className="w-5 h-5" />,
       content: t('seizureSafetyContent'),
       category: t('firstAid')
     },
     {
       title: t('poisoningResponse'),
       icon: <AlertTriangle className="w-5 h-5" />,
       content: t('poisoningResponseContent'),
       category: t('firstAid')
     },
     {
       title: t('heartAttackSigns'),
       icon: <Heart className="w-5 h-5" />,
       content: t('heartAttackSignsContent'),
       category: t('firstAid')
     },
     {
       title: t('strokeRecognition'),
       icon: <Brain className="w-5 h-5" />,
       content: t('strokeRecognitionContent'),
       category: t('firstAid')
     },
     {
       title: t('diabeticEmergency'),
       icon: <Pill className="w-5 h-5" />,
       content: t('diabeticEmergencyContent'),
       category: t('firstAid')
     }
];

  useEffect(() => {
    localStorage.setItem('savedTips', JSON.stringify(saved));
  }, [saved]);

  // Don't render until translations are ready
  if (!ready) {
    return <div>Loading...</div>;
  }


  const categories = useMemo(() => {
    const allCategory = t('all');
    return [allCategory, ...Array.from(new Set(tips.map(tip => tip.category)))];
  }, [tips, t]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const allCategory = t('all');
    return tips
      .filter(tip => (category === allCategory ? true : tip.category === category))
      .filter(tip => (showSavedOnly ? saved.includes(tip.title) : true))
      .filter(tip => (q ? (tip.title + ' ' + tip.content).toLowerCase().includes(q) : true));
  }, [query, category, showSavedOnly, saved, tips, t]);

  const toggleSaved = (title) => {
    setSaved(prev => prev.includes(title) ? prev.filter(t => t !== title) : [...prev, title]);
  };

  const shareTip = async (tip) => {
    const text = `${tip.title} — ${tip.content}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: t('healthAdvice'), text });
      } else {
        await navigator.clipboard.writeText(text);
        alert('Advice copied to clipboard!');
      }
    } catch {}
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Full-width gradient header to match other pages */}
      <div className="bg-gradient-to-br from-[#135052] to-[#ACC7C1] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">{t('healthAdvices')}</h1>
            <p className="text-white/90 max-w-3xl mx-auto">{t('healthAdvicesSubtitle')}</p>
          </div>
        </div>
      </div>

             <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

         {/* Symptom Guide */}
         <div className="mb-16">
           <div className="text-center mb-6">
             <h2 className="text-2xl font-bold text-gray-900 mb-1">{t('quickSymptomGuide')}</h2>
             <p className="text-gray-600">{t('quickSymptomGuideSubtitle')}</p>
           </div>

           <SymptomGuide />
         </div>

         {/* Controls */}
         <div className="mb-6 space-y-3">
           <div className="flex items-center gap-2">
             <div className="relative flex-1">
               <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
               <input
                 value={query}
                 onChange={(e) => setQuery(e.target.value)}
                 placeholder="Search advices..."
                 className="w-full pl-9 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#135052] focus:border-transparent"
               />
             </div>
             <div className="flex items-center gap-2">
               <Filter className="w-4 h-4 text-gray-400" />
               <select
                 value={category}
                 onChange={(e) => setCategory(e.target.value)}
                 className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#135052] focus:border-transparent"
               >
                 {categories.map(c => <option key={c} value={c}>{c}</option>)}
               </select>
             </div>
             <label className="flex items-center gap-2 text-sm text-gray-700">
               <input type="checkbox" checked={showSavedOnly} onChange={(e) => setShowSavedOnly(e.target.checked)} />
               Saved only
             </label>
           </div>
         </div>

         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
           {filtered.map((tip, i) => {
             const isSaved = saved.includes(tip.title);
             return (
               <div key={i} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow text-center flex flex-col h-full">
                 <div className="flex items-center justify-center mb-3 text-[#135052] gap-2">
                   {tip.icon}
                   <span className="font-semibold">{tip.title}</span>
                 </div>
                 <div className="flex justify-end -mt-8 mb-2">
                   <button
                     aria-label={t('saveAdvice')}
                     onClick={() => toggleSaved(tip.title)}
                     className={`${isSaved ? 'text-yellow-500' : 'text-gray-400 hover:text-yellow-500'}`}
                   >
                     {isSaved ? <Star className="w-5 h-5" /> : <StarOff className="w-5 h-5" />}
                   </button>
                 </div>
                 <p className="text-gray-700 text-sm leading-relaxed mb-4 flex-grow">{tip.content}</p>
                 <div className="flex items-center justify-center mt-auto">
                   <button
                     onClick={() => shareTip(tip)}
                     className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all font-medium"
                   >
                     <Share2 className="w-4 h-4" />
                     Share
                   </button>
                 </div>
               </div>
             );
           })}
         </div>

         <div className="mt-12 text-center">
           <a href="/services" className="inline-block bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-6 py-3 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all font-semibold">Explore Services</a>
         </div>
       </div>
    </div>
  );
};

// Lightweight rule‑based helper to suggest next steps
const SymptomGuide = () => {
  const { t } = useTranslation();
  const [area, setArea] = useState('head');
  const [main, setMain] = useState('pain');
  const [severity, setSeverity] = useState('mild');
  const [duration, setDuration] = useState('lt24');

  const assess = () => {
    // High‑risk red flags
    if ((area === 'chest' && severity !== 'mild') || (area === 'breath' && severity !== 'mild')) {
      return {
        title: t('possibleUrgentIssue'),
        detail: t('possibleUrgentIssueDetail'),
        action: 'urgent'
      };
    }
    if (severity === 'severe' || duration === 'gt72') {
      return {
        title: t('doctorAssessmentRecommended'),
        detail: t('doctorAssessmentRecommendedDetail'),
        action: 'soon'
      };
    }
    // Common patterns
    if (area === 'head' && main === 'pain') {
      return {
        title: t('likelyTensionHeadache'),
        detail: t('likelyTensionHeadacheDetail'),
        action: 'selfcare'
      };
    }
    if (area === 'throat' && main === 'sore') {
      return {
        title: t('soreThroatViral'),
        detail: t('soreThroatViralDetail'),
        action: 'selfcare'
      };
    }
    if (area === 'abdomen' && main === 'pain') {
      return {
        title: t('abdominalPain'),
        detail: t('abdominalPainDetail'),
        action: 'watch'
      };
    }
    if (area === 'back' && main === 'pain') {
      return {
        title: t('mechanicalBackPain'),
        detail: t('mechanicalBackPainDetail'),
        action: 'selfcare'
      };
    }
    return {
      title: t('generalAdvice'),
      detail: t('generalAdviceDetail'),
      action: 'watch'
    };
  };

  const result = assess();

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('area')}</label>
          <select value={area} onChange={(e) => setArea(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#135052] focus:border-transparent">
            <option value="head">{t('head')}</option>
            <option value="throat">{t('throat')}</option>
            <option value="chest">{t('chest')}</option>
            <option value="breath">{t('breathing')}</option>
            <option value="abdomen">{t('abdomen')}</option>
            <option value="back">{t('back')}</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('mainIssue')}</label>
          <select value={main} onChange={(e) => setMain(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#135052] focus:border-transparent">
            <option value="pain">{t('pain')}</option>
            <option value="sore">{t('sore')}</option>
            <option value="cough">{t('cough')}</option>
            <option value="fever">{t('fever')}</option>
            <option value="nausea">{t('nausea')}</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('severity')}</label>
          <select value={severity} onChange={(e) => setSeverity(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#135052] focus:border-transparent">
            <option value="mild">{t('mild')}</option>
            <option value="moderate">{t('moderate')}</option>
            <option value="severe">{t('severe')}</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('duration')}</label>
          <select value={duration} onChange={(e) => setDuration(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#135052] focus:border-transparent">
            <option value="lt24">{t('lessThan24h')}</option>
            <option value="24to72">{t('24to72h')}</option>
            <option value="gt72">{t('moreThan72h')}</option>
          </select>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 p-4 bg-gray-50">
        <h3 className="text-lg font-semibold text-gray-900 mb-1">{result.title}</h3>
        <p className="text-gray-700 mb-3">{result.detail}</p>
        <div className="flex flex-wrap gap-3">
          {result.action === 'urgent' && (
            <a href="https://wa.me/201044225388?text=Hello, I need urgent medical help. Please assist me immediately." className="inline-block bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-all font-medium">{t('seekUrgentHelp')}</a>
          )}
          {result.action !== 'urgent' && (
            <>
              <a href="https://wa.me/201044225388?text=Hello, I need to book a medical appointment. Please provide me with more information." className="inline-block bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-4 py-2 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all font-medium">{t('bookInstantCheckup')}</a>
              <a href="/services" className="inline-block bg-white border border-gray-300 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-100 transition-all font-medium">{t('browseServices')}</a>
            </>
          )}
        </div>
      </div>
      <p className="text-xs text-gray-500 mt-3">{t('symptomGuideDisclaimer')}</p>
    </div>
  );
};

export default Advices;


