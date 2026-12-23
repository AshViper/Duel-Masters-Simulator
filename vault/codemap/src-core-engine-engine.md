---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（8491行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L115 **export** interface `ApplyResult`
- L120 **export** fn `applyAction`
- L124 fn `applyOne`
- L139 **export** class `IllegalAction`
- L141 interface `Response`
- L205 **export** fn `describeTrigger`
- L215 **export** interface `PendingEffectItem`
- L227 **export** fn `pendingEffectList`
- L253 fn `civAssignable`
- L270 fn `bindSubjectFilters`
- L302 fn `bindCondition`
- L309 fn `bindEvent`
- L338 **export** class `Ctx`
- L8486 **export** fn `cancelableSource`

## メソッド

- L351 `handle`
- L466 `manualMoveByRule`
- L506 `manual`
- L514 `nextPhase`
- L521 `enterPhase`
- L527 `runPhase`
- L671 `turnSwitch`
- L725 `chargeMana`
- L738 `playCard`
- L845 `spendNextUse`
- L850 `picksOwnShields`
- L856 `playAlt`
- L871 `payAlt`
- L942 `battleBonus`
- L959 `attack`
- L989 `respond`
- L1012 `run`
- L1048 `insertFront`
- L1052 `flushTriggers`
- L1073 `faceDownUntapped`
- L1077 `offerHandTriggers`
- L1128 `pickManaToUntap`
- L1144 `gateCandidates`
- L1151 `gateReady`
- L1161 `fireZoneGates`
- L1177 `execZoneGate`
- L1220 `addTrigger`
- L1225 `execPickTrigger`
- L1251 `takeResponse`
- L1257 `effectTasks`
- L1262 `exec`
- L2544 `hasShieldTrigger`
- L2549 `execShieldTrigger`
- L2607 `spellTriggerGranted`
- L2614 `chosenCount`
- L2621 `conditionalTrigger`
- L2629 `execAttackSwap`
- L2710 `carryAttackCount`
- L2719 `stackFromBattle`
- L2750 `execCommandUnseal`
- L2807 `finalField`
- L2813 `sealsLocked`
- L2821 `sealCard`
- L2840 `afterSealRemoved`
- L2868 `crossGear`
- L2875 `godLinkHeads`
- L2892 `linkGod`
- L2902 `checkForcedAttack`
- L2907 `execLeave`
- L3307 `payCandidates`
- L3354 `execEffect`
- L6484 `useFree`
- L6531 `playFree`
- L6569 `execMove`
- L6705 `popTop`
- L6728 `faceUpShields`
- L6734 `removeFromShield`
- L6752 `placeOnShield`
- L6775 `putUnder`
- L6801 `deckLookReplaced`
- L6808 `underPlaced`
- L6814 `fireHyperspatialTriggers`
- L6829 `setTapped`
- L6837 `moveTo`
- L6847 `putEvolutionFree`
- L6894 `evolveTask`
- L6898 `putIntoBattle`
- L6920 `lookAtTop`
- L7076 `awakenLink`
- L7111 `equipEvolveLink`
- L7146 `unlink`
- L7168 `removeOwnSeals`
- L7203 `soulRaid`
- L7236 `withTargets`
- L7410 `abilityTasks`
- L7426 `fireElementEntered`
- L7436 `triggerFrom`
- L7491 `addSimultaneousSubject`
- L7503 `untapCreature`
- L7519 `graveWatchers`
- L7523 `awake`
- L7528 `triggerOthers`
- L7536 `whoMatches`
- L7541 `emit`
- L7887 `random`
- L7893 `shuffle`
- L7908 `topOfDeck`
- L7913 `draw`
- L7962 `deckToGrave`
- L7972 `shieldStays`
- L7976 `moveCard`
- L8216 `deckLockedBy`
- L8221 `checkStateBased`
- L8277 `gameOver`
- L8297 `sendUnderToDeckBottom`
- L8312 `avertLossFromHand`
- L8329 `avertLossDestroySelf`
- L8366 `avertLossDestroyOwn`
- L8412 `avertLossUnder`
- L8428 `avertLoss`
- L8472 `name`
- L8480 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:355 · CROSS:357 · HYPERIZE:370 · CANCEL_EFFECT:379 · CONCEDE:389 · MANUAL_MOVE:392 · MANUAL_TAP:403 · MANUAL_DRAW:408 · MANUAL_SHUFFLE:413 · MANUAL_POWER:418 · MANUAL_LOG:423 · NEXT_PHASE:433 · END_TURN:436 · CHARGE_MANA:439 · PLAY_CARD:441 · ATTACK:444 · TAP_ABILITY:446

### runPhase
start:534 · draw:616 · end:626

### exec
phase:1265 · elseMana:1269 · costPick:1279 · turnSwitch:1301 · effect:1305 · denyTriggers:1326 · confirmOptional:1346 · castSpell:1366 · spellToGrave:1459 · enterBattle:1625 · leave:1971 · commandUnseal:1974 · attackSwap:1977 · attackSwapOrder:1980 · pickTrigger:1993 · stepTrigger:1996 · abilityEnd:2021 · kirifudash:2024 · attackEnd:2040 · linkRelease:2077 · hyperize:2095 · blockStep:2116 · attackResolve:2144 · battle:2170 · battleWon:2288 · beforeBreak:2292 · breakShields:2300 · shieldTrigger:2521 · orderShieldTriggers:2524

### execLeave
stay:3010 · flipSource:3012 · tapSelf:3018 · millCheck:3021 · shedUnder:3033 · underToDeckBottom:3048 · gearBack:3058 · awakenSelf:3068 · unflip:3071 · shedTop:3080 · seal:3094 · escape:3103 · selfToMana:3113 · destroySelf:3116 · shieldToGrave:3119 · forbiddenCores:3134 · detachGear:3144 · faceUpShieldDown:3149 · faceUpShieldToGrave:3160 · avertCost:3178 · payCards:3211 · destroyOther:3248

### execEffect
draw:3361 · addManaFromDeck:3394 · addShieldFromDeck:3396 · choose:3404 · nextSummonDiscount:3409 · sealSelf:3413 · drawPerManaCivThenBottom:3416 · drawExtra:3424 · peekTopPlay:3427 · manaThenReveal:3439 · gStrikeUsed:3456 · kingCombine:3459 · gachinkoPlay:3471 · twinSpellsThenEnter:3492 · swapElementMana:3514 · markUsed:3541 · deckTopTo:3546 · revealUntilSameCost:3605 · discardRandom:3627 · destroyDuplicates:3662 · seal:3680 · repeatSummonTriggers:3684 · parityLock:3691 · stackTwo:3701 · linkGods:3723 · lockSpellCost:3747 · gachinkoRepeat:3757 · revealDistinctTypes:3780 · markUsed:3801 · lockSpellCiv:3804 · untapFormerUnder:3815 · underRandomToGrave:3819 · discardUnder:3833 · optional:3894 · opponentMay:3904 · sBack:3908 · ifChosen:3919 · repeat:3924 · chooseDest:3949 · revealTopAll:3969 · revealUntil:3996 · revealPairByDiscard:4042 · returnThisSpell:4052 · soulRelease:4055 · winIfLastUnder:4073 · extraTurnPerTop:4081 · moveUnderMany:4088 · revealTopLure:4124 · markCreature:4152 · swapShieldDeckTop:4156 · splitPiles:4183 · raceTopThree:4207 · tuckUnder:4237 · flipAll:4254 · flipChosenPsychic:4264 · lockCostOfChosen:4279 · hyperPerChosenCost:4290 · equipChosenWeapon:4295 · attachGear:4320 · buzzRenda:4350 · upToTimes:4385 · magibomber:4395 · attachSelfToAttacker:4429 · lookAttachAura:4434 · grPerOtherAura:4470 · moveAura:4479 · grPerExcess:4485 · recastSelf:4490 · kirikoSpells:4496 · jojoMax:4536 · nextUseDiscount:4544 · magiFight:4551 · auraFromGrave:4557 · civBury:4562 · buryOrdered:4587 · voidChoice:4602 · voidPut:4638 · crossSelf:4651 · mustAttackDestroy:4653 · underShield:4660 · crossToEvent:4671 · recross:4675 · yobinionFor:4690 · evolveOntoSelf:4701 · launcherE:4728 · lockAllBut:4753 · manual:4771 · extraTurn:4783 · skipRestOfTurn:4788 · ownerTopOrBottom:4797 · chooseName:4810 · useOnce:4830 · zoneGate:4835 · dSwitchFlip:4837 · winGame:4843 · breakShields:4847 · selfAction:4850 · turnStatic:4907 · playFree:4935 · cancelAttack:4952 · flipSelf:4959 · destroyTopCard:4982 · splitFate:4997 · castSelfTwin:5028 · castOwnTwin:5033 · atNextTurnStart:5052 · atTurnEnd:5053 · useAbilityOf:5066 · godLink:5104 · godUnlink:5119 · swapGraveMana:5137 · shieldForce:5146 · dynamo:5162 · shieldPlus:5172 · handPlay:5214 · revealTopUse:5250 · ninjaChange:5340 · payMana:5360 · grSummon:5371 · afterAttack:5382 · unlockHyper:5390 · drawWhenDestroyed:5395 · protectBelowChosen:5399 · ownerChoose:5406 · deckSpellDuel:5418 · stealSpells:5447 · skipNextUntap:5469 · shuffleElement:5472 · chooseNumber:5485 · lookAtHand:5495 · tapOrUntap:5500 · millFoeUntilCreature:5518 · civPick:5540 · echoFoeHand:5575 · popcorn:5605 · duelistLink:5630 · foeManaZero:5658 · breakAllButChosen:5661 · markLeaveIfAttacked:5667 · bottomAndRevive:5670 · colorlessExtraBreak:5687 · revealPick:5694 · handUnderCreature:5723 · formerUnderToHand:5737 · foeBuryFaceUp:5740 · loseGame:5759 · putSelfFromHand:5762 · fight:5765 · fightPair:5773 · gachinko:5810 · flipShieldFace:5836 · forceBlock:5842 · conditional:5846 · chooseOne:5851 · lookAtTop:5884 · pickAttackTarget:5887 · redirectAttack:5903 · putSelfOnto:5918 · becomeChosen:5931 · lockAttackUpToChosenCost:5940 · enterFromGrave:5947 · castManaTwins:5950 · mekuraidDone:5986 · powerMod:5992 · grantKeyword:6013 · move:6033 · ownerSacrifice:6035 · bounce:6040 · toHand:6041 · shieldToHand:6042 · graveyardToHand:6043 · toMana:6044 · toGraveyard:6045 · toShield:6046 · toDeckBottom:6047 · toDeckTop:6048 · putIntoBattle:6049 · destroy:6051 · tap:6059 · untap:6065 · turnFaceDown:6072 · putSelfIntoBattle:6077 · warpSummon:6084 · shuffleDeck:6096 · graveToDeckBottom:6103 · keepOneEachToDeck:6126 · graveyardToDeck:6177 · refreshHandShields:6207 · selfUnder:6238 · underOrShieldPile:6251 · revealTopUseOr:6299 · peekTopUse:6316 · revealTopCard:6351 · playRevealed:6408 · soulRaid:6431 · removeOwnSeals:6433 · equipEvolveLink:6435 · awakenLink:6438 · shieldGamble:6441 · playFromHandFree:6461

### execMove
abyss:6614 · battle:6623 · under:6641 · deckTop:6644 · deckBottom:6656 · shieldTop:6658

### emit
CARD_DRAWN:7547 · CREATURE_SUMMONED:7553 · CREATURE_DESTROYED:7644 · CARD_MOVED:7687 · CREATURE_LEFT:7725 · ATTACK_DECLARED:7737 · CREATURE_TAPPED:7755 · SHIELD_LEFT:7766 · UNDER_LEFT:7781 · CARD_TARGETED:7788 · BLOCKED:7791 · BATTLE_WON:7803 · TURN_STARTED:7818 · TURN_ENDED:7821 · BROKE_SHIELDS:7824 · SHIELD_BROKEN:7831 · SHIELD_ADDED:7836 · CARD_DISCARDED:7842 · CARD_PLAYED:7862 · SPELL_CAST:7870

