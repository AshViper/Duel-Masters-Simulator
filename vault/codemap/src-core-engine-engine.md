---
tags: [codemap, generated]
generated: 2026-12-24
---
# src/core/engine/engine.ts（10954行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L122 **export** interface `ApplyResult`
- L127 **export** fn `applyAction`
- L131 fn `applyOne`
- L146 **export** class `IllegalAction`
- L148 interface `Response`
- L221 **export** fn `describeTrigger`
- L231 **export** interface `PendingEffectItem`
- L243 **export** fn `pendingEffectList`
- L269 fn `civAssignable`
- L286 fn `bindSubjectFilters`
- L320 fn `bindCondition`
- L327 fn `bindEvent`
- L363 fn `bindChosen`
- L372 **export** class `Ctx`
- L10949 **export** fn `cancelableSource`

## メソッド

- L385 `handle`
- L513 `manualMoveByRule`
- L553 `manual`
- L561 `nextPhase`
- L568 `enterPhase`
- L574 `runPhase`
- L723 `turnSwitch`
- L783 `chargeMana`
- L796 `auraAttached`
- L806 `playCard`
- L921 `picksOwnShields`
- L927 `playAlt`
- L947 `payAlt`
- L1037 `battleBonus`
- L1056 `attack`
- L1094 `respond`
- L1117 `run`
- L1153 `insertFront`
- L1157 `flushTriggers`
- L1178 `faceDownUntapped`
- L1182 `offerHandTriggers`
- L1239 `pickManaToUntap`
- L1255 `gateCandidates`
- L1262 `gateReady`
- L1272 `fireZoneGates`
- L1288 `execZoneGate`
- L1331 `addTrigger`
- L1336 `execPickTrigger`
- L1362 `takeResponse`
- L1369 `holdDiscard`
- L1382 `noteUse`
- L1387 `effectTasks`
- L1392 `exec`
- L3160 `hasShieldTrigger`
- L3166 `execShieldTrigger`
- L3226 `spellTriggerGranted`
- L3233 `chosenCount`
- L3240 `conditionalTrigger`
- L3249 `execAttackSwap`
- L3333 `carryAttackCount`
- L3342 `stackFromBattle`
- L3373 `execCommandUnseal`
- L3430 `finalField`
- L3436 `sealsLocked`
- L3445 `sealCard`
- L3464 `afterSealRemoved`
- L3492 `crossGear`
- L3499 `godLinkHeads`
- L3518 `linkGod`
- L3529 `checkForcedAttack`
- L3535 `gearFromUnder`
- L3552 `godHead`
- L3556 `execLeave`
- L4082 `payCandidates`
- L4144 `discardingPlayer`
- L4150 `execEffect`
- L8616 `useFree`
- L8663 `playFree`
- L8699 `becomeTopCreature`
- L8718 `execMove`
- L8860 `popTop`
- L8883 `faceUpShields`
- L8889 `removeFromShield`
- L8907 `placeOnShield`
- L8930 `putUnder`
- L8958 `deckLookReplaced`
- L8965 `underPlaced`
- L8971 `fireHyperspatialTriggers`
- L8986 `setTapped`
- L8995 `moveTo`
- L9005 `putEvolutionFree`
- L9052 `evolveTask`
- L9056 `putIntoBattle`
- L9078 `lookAtTop`
- L9247 `awakenLink`
- L9291 `equipEvolveLink`
- L9327 `splitGodLink`
- L9339 `unlink`
- L9361 `removeOwnSeals`
- L9396 `soulRaid`
- L9429 `stacked`
- L9437 `withTargets`
- L9635 `abilityTasks`
- L9651 `fireElementEntered`
- L9661 `doublesLeave`
- L9668 `turnTriggers`
- L9678 `superTriggerLocked`
- L9682 `triggerFrom`
- L9753 `addSimultaneousSubject`
- L9765 `untapCreature`
- L9781 `graveWatchers`
- L9785 `awake`
- L9790 `triggerOthers`
- L9798 `whoMatches`
- L9803 `emit`
- L10193 `random`
- L10199 `shuffle`
- L10214 `shuffled`
- L10224 `topOfDeck`
- L10229 `draw`
- L10291 `deckToGrave`
- L10301 `shieldStays`
- L10305 `gachinkoWonBy`
- L10312 `tapPay`
- L10320 `moveCard`
- L10644 `deckLockedBy`
- L10649 `checkStateBased`
- L10714 `gameOver`
- L10740 `sendUnderToDeckBottom`
- L10755 `avertLossFromHand`
- L10778 `avertLossDestroySelf`
- L10833 `avertLossDestroyOwn`
- L10879 `avertLossUnder`
- L10895 `avertLoss`
- L10935 `name`
- L10943 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:389 · CROSS:391 · HYPERIZE:404 · CANCEL_EFFECT:413 · CONCEDE:423 · MANUAL_MOVE:426 · MANUAL_TAP:437 · MANUAL_DRAW:442 · MANUAL_SHUFFLE:447 · MANUAL_POWER:452 · MANUAL_LOG:457 · NEXT_PHASE:467 · END_TURN:470 · CHARGE_MANA:473 · PLAY_CARD:475 · ATTACK:478 · TAP_ABILITY:480

### runPhase
start:581 · draw:668 · end:678

### exec
phase:1395 · elseMana:1399 · costPick:1409 · turnSwitch:1431 · effect:1435 · denyTriggers:1472 · confirmOptional:1492 · castSpell:1512 · spellToGrave:1630 · enterBattle:1836 · leave:2231 · commandUnseal:2239 · attackSwap:2242 · attackSwapOrder:2245 · pickTrigger:2258 · stepTrigger:2261 · abilityEnd:2286 · kirifudash:2289 · attackEnd:2305 · linkRelease:2348 · hyperize:2366 · blockStep:2387 · attackResolve:2418 · directAttack:2447 · battle:2453 · battleWon:2699 · beforeBreak:2703 · breakShields:2715 · shieldTrigger:3137 · orderShieldTriggers:3140

### execLeave
stay:3700 · foeTopParity:3703 · discardSelf:3721 · effects:3724 · flipSource:3727 · foeBreaksShield:3733 · releaseCellToHyper:3737 · tapSource:3750 · tapSelf:3753 · underSource:3756 · millCheck:3759 · shedUnder:3771 · underToDeckBottom:3786 · gearBack:3796 · awakenSelf:3806 · unflip:3809 · shedTop:3823 · seal:3837 · escape:3846 · selfToMana:3856 · destroySelf:3859 · shieldToGrave:3862 · forbiddenCores:3877 · detachGear:3887 · faceUpShieldDown:3892 · faceUpShieldToGrave:3903 · avertCost:3921 · payCards:3954 · destroyOther:3994

### execEffect
draw:4160 · addManaFromDeck:4193 · addShieldFromDeck:4195 · choose:4203 · nextSummonDiscount:4208 · sealSelf:4219 · sealToDeckBottom:4222 · useTopIfNamed:4229 · eachChosen:4244 · openPack:4251 · swapShieldsDeck:4282 · castleToHand:4299 · enterOnCards:4314 · grSideways:4329 · grTopToMana:4336 · drawPerManaCivThenBottom:4343 · drawExtra:4351 · peekTopPlay:4354 · manaThenReveal:4366 · gStrikeUsed:4383 · kingCombine:4386 · gachinkoPlay:4402 · twinSpellsThenEnter:4424 · swapElementMana:4446 · markUsed:4473 · deckTopTo:4478 · revealUntilSameCost:4552 · discardRandom:4574 · discardSwap:4618 · faceDownShieldCards:4644 · topTwoAsShield:4654 · fightEach:4669 · offerTrigger:4680 · payTopCard:4683 · paidSummon:4715 · searchEvolveOntoSource:4770 · revealTopMulticolor:4790 · kingSpellDone:4797 · destroyDuplicates:4801 · seal:4819 · repeatSummonTriggers:4823 · parityLock:4830 · stackTwo:4840 · linkGods:4862 · lockSpellCost:4886 · gachinkoRepeat:4896 · revealDistinctTypes:4930 · markUsed:4951 · lockSpellCiv:4954 · graveAuraByDestroyedCost:4971 · grTopToBottom:4988 · untapFormerUnder:5000 · underRandomToGrave:5004 · discardUnder:5018 · optional:5084 · opponentMay:5094 · sBack:5098 · ifChosen:5109 · repeat:5114 · chooseDest:5154 · revealTopAll:5174 · revealUntil:5201 · revealPairByDiscard:5265 · returnThisSpell:5275 · soulRelease:5281 · winIfLastUnder:5299 · extraTurnPerTop:5307 · moveUnderMany:5314 · revealTopLure:5350 · markCreature:5378 · swapShieldDeckTop:5382 · splitPiles:5409 · raceTopThree:5433 · tuckUnder:5463 · flipAll:5480 · flipChosenPsychic:5491 · lockCostOfChosen:5506 · hyperPerChosenCost:5517 · equipChosenWeapon:5522 · attachGear:5547 · buzzRenda:5577 · upToTimes:5617 · magibomber:5627 · attachSelfToAttacker:5661 · lookAttachAura:5666 · grPerOtherAura:5702 · moveAura:5711 · grPerExcess:5718 · recastSelf:5723 · kirikoSpells:5736 · jojoMax:5776 · magiFight:5784 · auraFromGrave:5790 · blockedFoeDown:5796 · revealUntilDestroySmaller:5801 · tapManaQuake:5812 · revealFoePickBury:5836 · budgetPutFromManaGrave:5851 · revealAllRacePutOne:5875 · holdInHyperspatial:5900 · returnHeld:5905 · equipFromHyper:5913 · chooseRace:5939 · revealSpellsUnderSelf:5961 · castSpellUnderSelf:5973 · sabakiZ:5991 · tamaseedsBecomeCreatures:5997 · zeronLink:6000 · zeronBirth:6009 · zeroFoePower:6023 · civBury:6026 · buryOrdered:6051 · voidChoice:6066 · voidPut:6102 · crossSelf:6115 · mustAttackDestroy:6117 · underShield:6124 · crossToEvent:6142 · recross:6146 · yobinionFor:6161 · evolveOntoSelf:6172 · launcherE:6199 · returnBattlers:6230 · stripAllUnder:6236 · shuffleShields:6246 · returnUnderOfChosen:6258 · deckUnderChosen:6268 · thrillingThree:6281 · lockAllBut:6289 · manual:6307 · extraTurn:6319 · foeTopCost:6326 · addCivTurn:6335 · addRaceTurn:6339 · ifTopAll:6350 · flipAnyOwn:6357 · chosenOnTop:6368 · skipRestOfTurn:6373 · ownerTopOrBottom:6382 · chooseName:6395 · useOnce:6415 · zoneGate:6420 · dSwitchFlip:6422 · janken:6428 · evolvePerOwn:6467 · drawByIllustrator:6484 · putPerOwnCost:6498 · winGame:6507 · breakShields:6511 · selfAction:6514 · turnStatic:6578 · unlinkGod:6607 · playFree:6626 · cancelAttack:6645 · flipSelf:6655 · destroyTopCard:6679 · skipBattle:6697 · swapHandMana:6700 · redrawHand:6712 · splitFate:6722 · castSelfTwin:6753 · castOwnTwin:6758 · atNextTurnStart:6777 · atTurnEnd:6778 · useAbilityOf:6782 · godLink:6827 · godUnlink:6842 · swapGraveMana:6853 · shieldForce:6862 · dynamo:6878 · shieldPlus:6889 · handPlay:6931 · revealTopUse:6967 · ninjaChange:7057 · payMana:7077 · nextUseDiscount:7089 · reorderGr:7092 · peekTopVivid:7105 · auraFromMana:7123 · gatherAuras:7137 · moveAuraToOtherGr:7138 · destroyHostAfterBlock:7158 · revealDistinctRaces:7167 · chooseUntap:7187 · countOlUse:7200 · grSummon:7208 · afterAttack:7219 · unlockHyper:7227 · drawWhenDestroyed:7232 · protectBelowChosen:7236 · ownerChoose:7243 · deckSpellDuel:7255 · stealSpells:7284 · noUntapWhileSource:7306 · pickEachCivFromGrave:7311 · revealMatching:7331 · doubleNextEnterTrigger:7356 · borrowAbilities:7359 · bottomThenEvolveSelf:7367 · skipNextUntap:7377 · shuffleElement:7384 · chooseNumber:7397 · numberFromChosen:7407 · lookAtHand:7412 · tapOrUntap:7417 · millFoeUntilCreature:7435 · civPick:7457 · echoFoeHand:7492 · popcorn:7522 · duelistLink:7547 · foeManaZero:7575 · breakAllButChosen:7578 · markLeaveIfAttacked:7584 · openToAttack:7587 · lockPair:7590 · bottomAndRevive:7597 · revealPerHit:7614 · holdTappedBySource:7621 · unblockedDynamoBreak:7624 · revealSpellToCast:7628 · foePicksMyHand:7645 · deckSameNameForChosen:7657 · colorlessExtraBreak:7662 · revealPick:7669 · handUnderCreature:7699 · formerAurasToHand:7713 · grPickSummon:7716 · formerUnderToHand:7735 · foeBuryFaceUp:7739 · putDragheartCreature:7758 · announce:7774 · loseGame:7777 · putSelfFromHand:7780 · fight:7783 · fightPair:7792 · gachinko:7829 · flipShieldFace:7858 · destroyAttackTarget:7864 · uncrossAll:7869 · millDestroyCheaper:7873 · crossFormerGears:7882 · askDiscardShield:7889 · swapBlocker:7898 · gearAndHost:7906 · forceBlock:7916 · conditional:7925 · chooseOne:7930 · lookAtTop:7964 · pickAttackTarget:7967 · redirectAttack:7983 · putSelfOnto:7998 · becomeChosen:8011 · lockAttackUpToChosenCost:8020 · enterFromGrave:8027 · castManaTwins:8030 · mekuraidDone:8066 · powerMod:8072 · grantKeyword:8095 · move:8121 · foeTappedToPile:8127 · millUntil:8133 · ownerSacrifice:8143 · bounce:8148 · toHand:8149 · shieldToHand:8150 · graveyardToHand:8151 · toMana:8152 · toGraveyard:8153 · toShield:8154 · toDeckBottom:8155 · toDeckTop:8156 · putIntoBattle:8157 · destroy:8159 · ignoreStayThisTurn:8170 · tap:8173 · untap:8180 · turnFaceDown:8187 · putSelfIntoBattle:8192 · warpSummon:8199 · shuffleDeck:8211 · graveToDeckBottom:8218 · keepOneEachToDeck:8241 · graveyardToDeck:8292 · refreshHandShields:8323 · selfUnder:8354 · underOrShieldPile:8367 · revealTopUseOr:8415 · peekTopUse:8432 · powerPerTop:8467 · revealTopCard:8474 · playRevealed:8536 · soulRaid:8560 · removeOwnSeals:8562 · equipEvolveLink:8564 · awakenLink:8567 · shieldGamble:8570 · playFromHandFree:8590

### execMove
abyss:8763 · battle:8772 · under:8792 · deckTop:8795 · deckBottom:8807 · shieldTop:8809

### emit
CARD_DRAWN:9809 · CREATURE_SUMMONED:9815 · CREATURE_DESTROYED:9909 · CARD_MOVED:9960 · CREATURE_LEFT:10000 · ATTACK_DECLARED:10012 · CREATURE_TAPPED:10043 · SHIELD_LEFT:10058 · UNDER_LEFT:10073 · CARD_TARGETED:10080 · BLOCKED:10087 · BATTLE_WON:10096 · TURN_STARTED:10113 · TURN_ENDED:10116 · BROKE_SHIELDS:10119 · SHIELD_BROKEN:10127 · SHIELD_ADDED:10132 · CARD_DISCARDED:10139 · CARD_PLAYED:10166 · SPELL_CAST:10176

