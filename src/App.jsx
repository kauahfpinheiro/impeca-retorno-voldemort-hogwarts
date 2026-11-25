import { useCallback, useEffect, useState } from 'react';
import { getChapterById } from './data/chapters.js';
import { createInitialProgress, loadProgress, saveProgress } from './engine/storage.js';
import {
  recordChallengeSolved,
  recordWrongAttempt,
  startNewJourney,
} from './engine/gameReducer.js';
import {
  createDynamicSession,
  selectNextQuestionForSession,
} from './services/questionService.js';

import MagicParticles from './components/MagicParticles.jsx';
import TopBar from './components/TopBar.jsx';
import GrimoireModal from './components/GrimoireModal.jsx';
import HowToPlayModal from './components/HowToPlayModal.jsx';
import StatsModal from './components/StatsModal.jsx';
import AchievementsModal, { AchievementToastStack } from './components/AchievementsModal.jsx';

import TitleScreen from './components/screens/TitleScreen.jsx';
import IntroScreen from './components/screens/IntroScreen.jsx';
import MapScreen from './components/screens/MapScreen.jsx';
import ChallengeScreen from './components/screens/ChallengeScreen.jsx';
import ResultsScreen from './components/screens/ResultsScreen.jsx';
import BattleScreen from './components/screens/BattleScreen.jsx';
import VictoryScreen from './components/screens/VictoryScreen.jsx';

export default function App() {
  const [progress, setProgress] = useState(() => loadProgress() || createInitialProgress());
  const [screen, setScreen] = useState('title'); // title | intro | map | challenge | results | battle | victory
  const [activeChapterId, setActiveChapterId] = useState('ch1');

  const [grimoireOpen, setGrimoireOpen] = useState(false);
  const [howToOpen, setHowToOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [achievementsOpen, setAchievementsOpen] = useState(false);

  const [toasts, setToasts] = useState([]);
  const [transitionInfo, setTransitionInfo] = useState(null);

  // Auto-save whenever progress changes
  useEffect(() => {
    if (progress.hasStarted) {
      saveProgress(progress);
    }
  }, [progress]);

  // Close open modals on Escape key
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setGrimoireOpen(false);
        setHowToOpen(false);
        setStatsOpen(false);
        setAchievementsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const pushAchievementToasts = useCallback((ids) => {
    if (!ids || ids.length === 0) return;
    setToasts((prev) => Array.from(new Set([...prev, ...ids])));
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((id) => !ids.includes(id)));
    }, 5200);
  }, []);

  const navigateWithTransition = useCallback((nextScreen, title, subtitle) => {
    setTransitionInfo({ title, subtitle });
    window.setTimeout(() => {
      setScreen(nextScreen);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTransitionInfo(null);
    }, 480);
  }, []);

  const handleStartNew = (playerName, houseId) => {
    const { progress: fresh, newlyUnlocked } = startNewJourney(playerName, houseId);
    setProgress(fresh);
    saveProgress(fresh);
    pushAchievementToasts(newlyUnlocked);
    navigateWithTransition('intro', 'Hogwarts Convoca Você', 'Abrindo carta selada...');
  };

  const handleContinue = () => {
    if (!progress.hasStarted) return;
    if (!progress.introCompleted) {
      setScreen('intro');
    } else if (progress.activeSession && !progress.activeSession.completed) {
      const mId = progress.activeSession.missionId;
      setActiveChapterId(mId);
      setScreen(mId === 'ch3' ? 'battle' : 'challenge');
    } else {
      setScreen('map');
    }
  };

  const handleFinishIntro = () => {
    setProgress((prev) => ({ ...prev, introCompleted: true }));
    navigateWithTransition('map', 'Mapa da Jornada', 'Carregando rotas de Hogwarts...');
  };

  const handleResumeSession = useCallback(() => {
    if (!progress.activeSession || progress.activeSession.completed) return;
    const mId = progress.activeSession.missionId;
    const chapter = getChapterById(mId);
    setActiveChapterId(mId);
    navigateWithTransition(
      mId === 'ch3' ? 'battle' : 'challenge',
      `Retomando: ${chapter.title}`,
      `Desafio ${progress.activeSession.outcomes.length + 1} de ${progress.activeSession.totalSlots}`
    );
  }, [progress.activeSession, navigateWithTransition]);

  const handleSelectChapter = useCallback(
    (chapterId, options = {}) => {
      const chapter = getChapterById(chapterId);
      setActiveChapterId(chapterId);

      // Se existir uma sessão em andamento para esta mesma missão e não for forceNew, retoma
      const existing = progress.activeSession;
      if (
        !options.forceNew &&
        !options.preferredCategory &&
        existing &&
        existing.missionId === chapterId &&
        !existing.completed
      ) {
        navigateWithTransition(
          chapterId === 'ch3' ? 'battle' : 'challenge',
          `Retomando: ${chapter.title}`,
          chapter.location
        );
        return;
      }

      const freshSession = createDynamicSession({
        missionId: chapterId,
        adaptiveState: progress.adaptiveState,
        recentQuestionIds: progress.recentQuestionIds,
        preferredCategory: options.preferredCategory || null,
      });

      setProgress((prev) => ({
        ...prev,
        activeSession: freshSession,
      }));

      const targetScreen = chapterId === 'ch3' ? 'battle' : 'challenge';
      navigateWithTransition(
        targetScreen,
        `${chapter.kind === 'campaign' ? `Capítulo ${chapter.number}: ` : ''}${chapter.title}`,
        chapter.location
      );
    },
    [progress.activeSession, progress.adaptiveState, progress.recentQuestionIds, navigateWithTransition]
  );

  const handleWrongAttempt = useCallback(
    (chapterId, challenge) => {
      const res = recordWrongAttempt(progress, chapterId, challenge);
      setProgress(res.nextProgress);
      return res;
    },
    [progress]
  );

  const handleUpdateBattleVitality = useCallback((bossEnergy, playerShield) => {
    setProgress((prev) => {
      if (!prev.activeSession) return prev;
      return {
        ...prev,
        activeSession: {
          ...prev.activeSession,
          bossEnergy,
          playerShield,
        },
      };
    });
  }, []);

  const handleSolveChallenge = useCallback(
    (chapterId, challenge, payload) => {
      const currentSession = progress.activeSession;
      const outcomeEntry = {
        questionId: challenge.id,
        category: challenge.category,
        difficulty: challenge.difficulty,
        source: challenge.source,
        firstTry: payload.wrongAttempts === 0,
        wrongAttempts: payload.wrongAttempts,
        hintsUsed: payload.hintsUsed,
        responseSeconds: payload.responseSeconds || 15,
        userAnswer: payload.userAnswer,
      };

      // Calcula recompensas e novo progresso
      const tempOutcomes = [...(currentSession?.outcomes || []), outcomeEntry];
      const tempSnapshot = currentSession
        ? {
            ...currentSession,
            outcomes: tempOutcomes,
            bossEnergy:
              typeof payload.bossEnergyAfter === 'number'
                ? payload.bossEnergyAfter
                : currentSession.bossEnergy,
            playerShield:
              typeof payload.playerShieldAfter === 'number'
                ? payload.playerShieldAfter
                : currentSession.playerShield,
            completed: Boolean(payload.isFinalChallengeOfRun),
          }
        : null;

      const res = recordChallengeSolved(progress, chapterId, challenge, {
        ...payload,
        sessionSnapshot: tempSnapshot,
      });

      setProgress(res.nextProgress);

      if (res.newlyUnlocked.length > 0) {
        pushAchievementToasts(res.newlyUnlocked);
      }

      return res;
    },
    [progress, pushAchievementToasts]
  );

  const handleAdvanceChallenge = useCallback(() => {
    setProgress((prev) => {
      const sess = prev.activeSession;
      if (!sess || sess.completed) return prev;

      const nextSlot = sess.currentIndex + 1;
      if (nextSlot >= sess.totalSlots) return prev;

      // Seleciona a próxima questão usando o adaptiveState JÁ ATUALIZADO!
      const nextQuestion = selectNextQuestionForSession({
        missionId: sess.missionId,
        slotIndex: nextSlot,
        sessionQuestions: sess.questions,
        adaptiveState: prev.adaptiveState,
        recentQuestionIds: prev.recentQuestionIds,
      });

      return {
        ...prev,
        activeSession: {
          ...sess,
          currentIndex: nextSlot,
          questions: [...sess.questions, nextQuestion],
        },
      };
    });
  }, []);

  const handleTickTime = useCallback((chapterId, deltaSeconds) => {
    setProgress((prev) => ({
      ...prev,
      activeSession:
        prev.activeSession && prev.activeSession.missionId === chapterId
          ? {
              ...prev.activeSession,
              elapsedSeconds: (prev.activeSession.elapsedSeconds || 0) + deltaSeconds,
            }
          : prev.activeSession,
      chapterStats: {
        ...prev.chapterStats,
        [chapterId]: {
          ...(prev.chapterStats?.[chapterId] || { elapsedSeconds: 0, bonusAwarded: false }),
          elapsedSeconds: (prev.chapterStats?.[chapterId]?.elapsedSeconds || 0) + deltaSeconds,
        },
      },
    }));
  }, []);

  const handleFinishChapter = (chapterId) => {
    setActiveChapterId(chapterId);
    setProgress((prev) => ({ ...prev, activeSession: null }));
    navigateWithTransition('results', 'Missão Concluída!', 'Registrando XP e evolução em Hogwarts...');
  };

  const handleVictory = () => {
    setProgress((prev) => ({ ...prev, activeSession: null }));
    navigateWithTransition('victory', 'Voldemort Derrotado!', 'A luz retorna ao Salão Principal...');
  };

  const handlePracticeCategory = useCallback(
    (missionId, category) => {
      handleSelectChapter(missionId, { forceNew: true, preferredCategory: category });
    },
    [handleSelectChapter]
  );

  return (
    <div className="app-shell">
      <MagicParticles variant={screen === 'battle' ? 'emerald' : 'gold'} />

      <TopBar
        progress={progress}
        screen={screen}
        onGoMap={() => setScreen('map')}
        onGoTitle={() => setScreen('title')}
        onOpenGrimoire={() => setGrimoireOpen(true)}
        onOpenStats={() => setStatsOpen(true)}
        onOpenAchievements={() => setAchievementsOpen(true)}
      />

      <main className={`app-main ${screen === 'battle' ? 'wide' : ''}`}>
        {screen === 'title' && (
          <TitleScreen
            progress={progress}
            onStartNew={handleStartNew}
            onContinue={handleContinue}
            onOpenHowToPlay={() => setHowToOpen(true)}
          />
        )}

        {screen === 'intro' && (
          <IntroScreen progress={progress} onFinishIntro={handleFinishIntro} />
        )}

        {screen === 'map' && (
          <MapScreen
            progress={progress}
            onSelectChapter={handleSelectChapter}
            onResumeSession={handleResumeSession}
            onViewResults={(chId) => {
              setActiveChapterId(chId);
              setScreen('results');
            }}
            onOpenVictory={() => setScreen('victory')}
            onOpenStats={() => setStatsOpen(true)}
            onReplayIntro={() => setScreen('intro')}
          />
        )}

        {screen === 'challenge' && (
          <ChallengeScreen
            key={progress.activeSession?.sessionId || activeChapterId}
            chapterId={activeChapterId}
            session={progress.activeSession}
            onWrongAttempt={handleWrongAttempt}
            onSolveChallenge={handleSolveChallenge}
            onAdvanceChallenge={handleAdvanceChallenge}
            onTickTime={handleTickTime}
            onFinishChapter={handleFinishChapter}
            onOpenGrimoire={() => setGrimoireOpen(true)}
          />
        )}

        {screen === 'results' && (
          <ResultsScreen
            chapterId={activeChapterId}
            progress={progress}
            onGoMap={() => setScreen('map')}
            onNextChapter={handleSelectChapter}
            onReplayChapter={handleSelectChapter}
            onOpenStats={() => setStatsOpen(true)}
          />
        )}

        {screen === 'battle' && (
          <BattleScreen
            key={progress.activeSession?.sessionId || 'battle'}
            progress={progress}
            session={progress.activeSession}
            onWrongAttempt={handleWrongAttempt}
            onSolveChallenge={handleSolveChallenge}
            onAdvanceChallenge={handleAdvanceChallenge}
            onUpdateBattleVitality={handleUpdateBattleVitality}
            onTickTime={handleTickTime}
            onVictory={handleVictory}
            onOpenGrimoire={() => setGrimoireOpen(true)}
          />
        )}

        {screen === 'victory' && (
          <VictoryScreen
            progress={progress}
            onGoMap={() => setScreen('map')}
            onViewResults={(chId) => {
              setActiveChapterId(chId);
              setScreen('results');
            }}
            onOpenStats={() => setStatsOpen(true)}
            onResetAndTitle={() => setScreen('title')}
          />
        )}
      </main>

      {/* Modals */}
      <GrimoireModal isOpen={grimoireOpen} onClose={() => setGrimoireOpen(false)} />
      <HowToPlayModal isOpen={howToOpen} onClose={() => setHowToOpen(false)} />
      <StatsModal
        isOpen={statsOpen}
        progress={progress}
        onClose={() => setStatsOpen(false)}
        onPracticeCategory={handlePracticeCategory}
      />
      <AchievementsModal
        isOpen={achievementsOpen}
        unlockedIds={progress.achievements}
        onClose={() => setAchievementsOpen(false)}
      />

      {/* Achievement Toast Notifications */}
      <AchievementToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((item) => item !== id))}
      />

      {/* Magical Chapter Transition Overlay */}
      {transitionInfo && (
        <div className="transition-overlay" role="status" aria-live="polite">
          <div className="transition-rune" aria-hidden="true" />
          <h2 className="display-title" style={{ fontSize: '1.65rem', marginBottom: 6 }}>
            {transitionInfo.title}
          </h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{transitionInfo.subtitle}</p>
        </div>
      )}
    </div>
  );
}
