---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（7974行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L114 **export** interface `ApplyResult`
- L119 **export** fn `applyAction`
- L123 fn `applyOne`
- L138 **export** class `IllegalAction`
- L140 interface `Response`
- L203 **export** fn `describeTrigger`
- L213 **export** interface `PendingEffectItem`
- L225 **export** fn `pendingEffectList`
- L251 fn `civAssignable`
- L268 fn `bindSubjectFilters`
- L300 fn `bindCondition`
- L307 fn `bindEvent`
- L335 **export** class `Ctx`
- L7969 **export** fn `cancelableSource`

## メソッド

- L348 `handle`
- L463 `manualMoveByRule`
- L503 `manual`
- L511 `nextPhase`
- L518 `enterPhase`
- L524 `runPhase`
- L659 `turnSwitch`
- L706 `chargeMana`
- L719 `playCard`
- L818 `playAlt`
- L833 `payAlt`
- L903 `battleBonus`
- L920 `attack`
- L949 `respond`
- L972 `run`
- L1008 `insertFront`
- L1012 `flushTriggers`
- L1033 `faceDownUntapped`
- L1037 `offerHandTriggers`
- L1088 `pickManaToUntap`
- L1104 `gateCandidates`
- L1111 `gateReady`
- L1121 `fireZoneGates`
- L1137 `execZoneGate`
- L1180 `addTrigger`
- L1185 `execPickTrigger`
- L1211 `takeResponse`
- L1217 `effectTasks`
- L1222 `exec`
- L2427 `hasShieldTrigger`
- L2432 `execShieldTrigger`
- L2490 `spellTriggerGranted`
- L2497 `chosenCount`
- L2504 `conditionalTrigger`
- L2512 `execAttackSwap`
- L2593 `carryAttackCount`
- L2602 `stackFromBattle`
- L2633 `execCommandUnseal`
- L2690 `finalField`
- L2696 `sealsLocked`
- L2704 `sealCard`
- L2723 `afterSealRemoved`
- L2751 `crossGear`
- L2758 `godLinkHeads`
- L2775 `linkGod`
- L2785 `checkForcedAttack`
- L2790 `execLeave`
- L3177 `payCandidates`
- L3224 `execEffect`
- L6022 `useFree`
- L6069 `playFree`
- L6105 `execMove`
- L6241 `popTop`
- L6260 `faceUpShields`
- L6266 `removeFromShield`
- L6284 `placeOnShield`
- L6307 `putUnder`
- L6333 `deckLookReplaced`
- L6340 `underPlaced`
- L6346 `fireHyperspatialTriggers`
- L6361 `setTapped`
- L6369 `moveTo`
- L6379 `putEvolutionFree`
- L6426 `evolveTask`
- L6430 `putIntoBattle`
- L6452 `lookAtTop`
- L6608 `awakenLink`
- L6643 `equipEvolveLink`
- L6678 `unlink`
- L6700 `removeOwnSeals`
- L6735 `soulRaid`
- L6768 `withTargets`
- L6931 `abilityTasks`
- L6947 `fireElementEntered`
- L6957 `triggerFrom`
- L7012 `addSimultaneousSubject`
- L7024 `untapCreature`
- L7040 `graveWatchers`
- L7044 `awake`
- L7049 `triggerOthers`
- L7057 `whoMatches`
- L7062 `emit`
- L7398 `random`
- L7404 `shuffle`
- L7419 `topOfDeck`
- L7424 `draw`
- L7466 `deckToGrave`
- L7476 `shieldStays`
- L7480 `moveCard`
- L7706 `deckLockedBy`
- L7711 `checkStateBased`
- L7767 `gameOver`
- L7787 `sendUnderToDeckBottom`
- L7802 `avertLossFromHand`
- L7819 `avertLossDestroySelf`
- L7856 `avertLossDestroyOwn`
- L7902 `avertLossUnder`
- L7918 `avertLoss`
- L7955 `name`
- L7963 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:352 · CROSS:354 · HYPERIZE:367 · CANCEL_EFFECT:376 · CONCEDE:386 · MANUAL_MOVE:389 · MANUAL_TAP:400 · MANUAL_DRAW:405 · MANUAL_SHUFFLE:410 · MANUAL_POWER:415 · MANUAL_LOG:420 · NEXT_PHASE:430 · END_TURN:433 · CHARGE_MANA:436 · PLAY_CARD:438 · ATTACK:441 · TAP_ABILITY:443

### runPhase
start:531 · draw:604 · end:614

### exec
phase:1225 · turnSwitch:1229 · effect:1233 · denyTriggers:1254 · confirmOptional:1274 · castSpell:1294 · spellToGrave:1387 · enterBattle:1552 · leave:1898 · commandUnseal:1901 · attackSwap:1904 · attackSwapOrder:1907 · pickTrigger:1920 · stepTrigger:1923 · abilityEnd:1948 · kirifudash:1951 · attackEnd:1967 · linkRelease:1992 · hyperize:2010 · blockStep:2031 · attackResolve:2059 · battle:2085 · battleWon:2189 · beforeBreak:2193 · breakShields:2201 · shieldTrigger:2404 · orderShieldTriggers:2407

### execLeave
stay:2893 · flipSource:2895 · tapSelf:2901 · millCheck:2904 · shedUnder:2916 · underToDeckBottom:2931 · awakenSelf:2941 · unflip:2944 · shedTop:2953 · seal:2967 · escape:2976 · selfToMana:2986 · destroySelf:2989 · shieldToGrave:2992 · forbiddenCores:3007 · detachGear:3017 · faceUpShieldDown:3022 · faceUpShieldToGrave:3033 · avertCost:3051 · payCards:3084 · destroyOther:3120

### execEffect
draw:3231 · addManaFromDeck:3264 · addShieldFromDeck:3266 · choose:3274 · nextSummonDiscount:3279 · sealSelf:3283 · drawPerManaCivThenBottom:3286 · drawExtra:3294 · peekTopPlay:3297 · manaThenReveal:3309 · gStrikeUsed:3326 · kingCombine:3329 · gachinkoPlay:3341 · twinSpellsThenEnter:3362 · swapElementMana:3384 · markUsed:3411 · deckTopTo:3416 · revealUntilSameCost:3475 · discardRandom:3497 · destroyDuplicates:3532 · seal:3550 · repeatSummonTriggers:3554 · parityLock:3561 · stackTwo:3571 · linkGods:3593 · lockSpellCost:3617 · gachinkoRepeat:3627 · revealDistinctTypes:3650 · markUsed:3671 · lockSpellCiv:3674 · untapFormerUnder:3685 · underRandomToGrave:3689 · discardUnder:3703 · optional:3764 · opponentMay:3774 · sBack:3778 · ifChosen:3789 · repeat:3794 · chooseDest:3819 · revealTopAll:3839 · revealUntil:3866 · revealPairByDiscard:3907 · returnThisSpell:3917 · soulRelease:3920 · winIfLastUnder:3938 · extraTurnPerTop:3946 · moveUnderMany:3953 · revealTopLure:3989 · raceTopThree:4017 · tuckUnder:4043 · flipAll:4060 · flipChosenPsychic:4070 · lockCostOfChosen:4085 · hyperPerChosenCost:4096 · equipChosenWeapon:4101 · attachGear:4126 · buzzRenda:4156 · upToTimes:4185 · magibomber:4195 · crossToEvent:4225 · recross:4229 · yobinionFor:4244 · evolveOntoSelf:4255 · launcherE:4282 · lockAllBut:4307 · manual:4325 · extraTurn:4337 · skipRestOfTurn:4342 · ownerTopOrBottom:4351 · chooseName:4364 · useOnce:4384 · zoneGate:4389 · dSwitchFlip:4391 · winGame:4397 · breakShields:4401 · selfAction:4404 · turnStatic:4461 · playFree:4484 · cancelAttack:4501 · flipSelf:4508 · destroyTopCard:4531 · splitFate:4546 · castSelfTwin:4577 · castOwnTwin:4582 · atNextTurnStart:4601 · atTurnEnd:4602 · useAbilityOf:4615 · godLink:4653 · godUnlink:4668 · swapGraveMana:4686 · shieldForce:4695 · dynamo:4711 · shieldPlus:4721 · handPlay:4763 · revealTopUse:4799 · ninjaChange:4889 · payMana:4909 · grSummon:4920 · afterAttack:4931 · unlockHyper:4939 · drawWhenDestroyed:4944 · protectBelowChosen:4948 · ownerChoose:4955 · deckSpellDuel:4967 · stealSpells:4996 · skipNextUntap:5018 · shuffleElement:5021 · chooseNumber:5034 · lookAtHand:5044 · tapOrUntap:5049 · millFoeUntilCreature:5067 · civPick:5089 · echoFoeHand:5124 · popcorn:5154 · duelistLink:5179 · foeManaZero:5207 · breakAllButChosen:5210 · markLeaveIfAttacked:5216 · bottomAndRevive:5219 · colorlessExtraBreak:5236 · revealPick:5243 · handUnderCreature:5272 · formerUnderToHand:5286 · foeBuryFaceUp:5289 · loseGame:5308 · putSelfFromHand:5311 · fight:5314 · fightPair:5322 · gachinko:5359 · flipShieldFace:5385 · forceBlock:5391 · conditional:5395 · chooseOne:5400 · lookAtTop:5433 · pickAttackTarget:5436 · redirectAttack:5452 · putSelfOnto:5467 · becomeChosen:5480 · lockAttackUpToChosenCost:5489 · enterFromGrave:5496 · castManaTwins:5499 · mekuraidDone:5535 · powerMod:5541 · grantKeyword:5561 · move:5581 · ownerSacrifice:5583 · bounce:5588 · toHand:5589 · shieldToHand:5590 · graveyardToHand:5591 · toMana:5592 · toGraveyard:5593 · toShield:5594 · toDeckBottom:5595 · toDeckTop:5596 · putIntoBattle:5597 · destroy:5599 · tap:5607 · untap:5609 · turnFaceDown:5616 · putSelfIntoBattle:5621 · warpSummon:5628 · shuffleDeck:5640 · graveToDeckBottom:5647 · keepOneEachToDeck:5670 · graveyardToDeck:5715 · refreshHandShields:5745 · selfUnder:5776 · underOrShieldPile:5789 · revealTopUseOr:5837 · peekTopUse:5854 · revealTopCard:5889 · playRevealed:5946 · soulRaid:5969 · removeOwnSeals:5971 · equipEvolveLink:5973 · awakenLink:5976 · shieldGamble:5979 · playFromHandFree:5999

### execMove
abyss:6150 · battle:6159 · under:6177 · deckTop:6180 · deckBottom:6192 · shieldTop:6194

### emit
CARD_DRAWN:7068 · CREATURE_SUMMONED:7073 · CREATURE_DESTROYED:7164 · CARD_MOVED:7203 · CREATURE_LEFT:7241 · ATTACK_DECLARED:7253 · CREATURE_TAPPED:7271 · SHIELD_LEFT:7278 · UNDER_LEFT:7293 · CARD_TARGETED:7300 · BLOCKED:7303 · BATTLE_WON:7314 · TURN_STARTED:7329 · TURN_ENDED:7332 · BROKE_SHIELDS:7335 · SHIELD_BROKEN:7342 · SHIELD_ADDED:7347 · CARD_DISCARDED:7353 · CARD_PLAYED:7373 · SPELL_CAST:7381

