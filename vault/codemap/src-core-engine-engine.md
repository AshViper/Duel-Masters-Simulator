---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（9453行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L117 **export** interface `ApplyResult`
- L122 **export** fn `applyAction`
- L126 fn `applyOne`
- L141 **export** class `IllegalAction`
- L143 interface `Response`
- L210 **export** fn `describeTrigger`
- L220 **export** interface `PendingEffectItem`
- L232 **export** fn `pendingEffectList`
- L258 fn `civAssignable`
- L275 fn `bindSubjectFilters`
- L307 fn `bindCondition`
- L314 fn `bindEvent`
- L344 **export** class `Ctx`
- L9448 **export** fn `cancelableSource`

## メソッド

- L357 `handle`
- L472 `manualMoveByRule`
- L512 `manual`
- L520 `nextPhase`
- L527 `enterPhase`
- L533 `runPhase`
- L679 `turnSwitch`
- L736 `chargeMana`
- L749 `auraAttached`
- L759 `playCard`
- L872 `picksOwnShields`
- L878 `playAlt`
- L898 `payAlt`
- L986 `battleBonus`
- L1003 `attack`
- L1034 `respond`
- L1057 `run`
- L1093 `insertFront`
- L1097 `flushTriggers`
- L1118 `faceDownUntapped`
- L1122 `offerHandTriggers`
- L1173 `pickManaToUntap`
- L1189 `gateCandidates`
- L1196 `gateReady`
- L1206 `fireZoneGates`
- L1222 `execZoneGate`
- L1265 `addTrigger`
- L1270 `execPickTrigger`
- L1296 `takeResponse`
- L1303 `holdDiscard`
- L1316 `noteUse`
- L1321 `effectTasks`
- L1326 `exec`
- L2711 `hasShieldTrigger`
- L2717 `execShieldTrigger`
- L2775 `spellTriggerGranted`
- L2782 `chosenCount`
- L2789 `conditionalTrigger`
- L2798 `execAttackSwap`
- L2882 `carryAttackCount`
- L2891 `stackFromBattle`
- L2922 `execCommandUnseal`
- L2979 `finalField`
- L2985 `sealsLocked`
- L2993 `sealCard`
- L3012 `afterSealRemoved`
- L3040 `crossGear`
- L3047 `godLinkHeads`
- L3064 `linkGod`
- L3075 `checkForcedAttack`
- L3081 `gearFromUnder`
- L3098 `godHead`
- L3102 `execLeave`
- L3562 `payCandidates`
- L3617 `execEffect`
- L7341 `useFree`
- L7388 `playFree`
- L7425 `execMove`
- L7564 `popTop`
- L7587 `faceUpShields`
- L7593 `removeFromShield`
- L7611 `placeOnShield`
- L7634 `putUnder`
- L7660 `deckLookReplaced`
- L7667 `underPlaced`
- L7673 `fireHyperspatialTriggers`
- L7688 `setTapped`
- L7697 `moveTo`
- L7707 `putEvolutionFree`
- L7754 `evolveTask`
- L7758 `putIntoBattle`
- L7780 `lookAtTop`
- L7936 `awakenLink`
- L7971 `equipEvolveLink`
- L8006 `unlink`
- L8028 `removeOwnSeals`
- L8063 `soulRaid`
- L8096 `withTargets`
- L8270 `abilityTasks`
- L8286 `fireElementEntered`
- L8296 `doublesLeave`
- L8302 `triggerFrom`
- L8368 `addSimultaneousSubject`
- L8380 `untapCreature`
- L8396 `graveWatchers`
- L8400 `awake`
- L8405 `triggerOthers`
- L8413 `whoMatches`
- L8418 `emit`
- L8785 `random`
- L8791 `shuffle`
- L8806 `topOfDeck`
- L8811 `draw`
- L8873 `deckToGrave`
- L8883 `shieldStays`
- L8887 `moveCard`
- L9172 `deckLockedBy`
- L9177 `checkStateBased`
- L9233 `gameOver`
- L9259 `sendUnderToDeckBottom`
- L9274 `avertLossFromHand`
- L9291 `avertLossDestroySelf`
- L9328 `avertLossDestroyOwn`
- L9374 `avertLossUnder`
- L9390 `avertLoss`
- L9434 `name`
- L9442 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:361 · CROSS:363 · HYPERIZE:376 · CANCEL_EFFECT:385 · CONCEDE:395 · MANUAL_MOVE:398 · MANUAL_TAP:409 · MANUAL_DRAW:414 · MANUAL_SHUFFLE:419 · MANUAL_POWER:424 · MANUAL_LOG:429 · NEXT_PHASE:439 · END_TURN:442 · CHARGE_MANA:445 · PLAY_CARD:447 · ATTACK:450 · TAP_ABILITY:452

### runPhase
start:540 · draw:624 · end:634

### exec
phase:1329 · elseMana:1333 · costPick:1343 · turnSwitch:1365 · effect:1369 · denyTriggers:1398 · confirmOptional:1418 · castSpell:1438 · spellToGrave:1539 · enterBattle:1707 · leave:2061 · commandUnseal:2064 · attackSwap:2067 · attackSwapOrder:2070 · pickTrigger:2083 · stepTrigger:2086 · abilityEnd:2111 · kirifudash:2114 · attackEnd:2130 · linkRelease:2173 · hyperize:2191 · blockStep:2212 · attackResolve:2240 · battle:2266 · battleWon:2416 · beforeBreak:2420 · breakShields:2428 · shieldTrigger:2688 · orderShieldTriggers:2691

### execLeave
stay:3240 · flipSource:3242 · foeBreaksShield:3248 · releaseCellToHyper:3252 · tapSelf:3265 · millCheck:3268 · shedUnder:3280 · underToDeckBottom:3295 · gearBack:3305 · awakenSelf:3315 · unflip:3318 · shedTop:3332 · seal:3346 · escape:3355 · selfToMana:3365 · destroySelf:3368 · shieldToGrave:3371 · forbiddenCores:3386 · detachGear:3396 · faceUpShieldDown:3401 · faceUpShieldToGrave:3412 · avertCost:3430 · payCards:3463 · destroyOther:3500

### execEffect
draw:3624 · addManaFromDeck:3657 · addShieldFromDeck:3659 · choose:3667 · nextSummonDiscount:3672 · sealSelf:3676 · drawPerManaCivThenBottom:3679 · drawExtra:3687 · peekTopPlay:3690 · manaThenReveal:3702 · gStrikeUsed:3719 · kingCombine:3722 · gachinkoPlay:3734 · twinSpellsThenEnter:3755 · swapElementMana:3777 · markUsed:3804 · deckTopTo:3809 · revealUntilSameCost:3868 · discardRandom:3890 · discardSwap:3929 · paidSummon:3955 · searchEvolveOntoSource:3979 · revealTopMulticolor:3999 · kingSpellDone:4006 · destroyDuplicates:4010 · seal:4028 · repeatSummonTriggers:4032 · parityLock:4039 · stackTwo:4049 · linkGods:4071 · lockSpellCost:4095 · gachinkoRepeat:4105 · revealDistinctTypes:4132 · markUsed:4153 · lockSpellCiv:4156 · untapFormerUnder:4167 · underRandomToGrave:4171 · discardUnder:4185 · optional:4246 · opponentMay:4256 · sBack:4260 · ifChosen:4271 · repeat:4276 · chooseDest:4303 · revealTopAll:4323 · revealUntil:4350 · revealPairByDiscard:4401 · returnThisSpell:4411 · soulRelease:4414 · winIfLastUnder:4432 · extraTurnPerTop:4440 · moveUnderMany:4447 · revealTopLure:4483 · markCreature:4511 · swapShieldDeckTop:4515 · splitPiles:4542 · raceTopThree:4566 · tuckUnder:4596 · flipAll:4613 · flipChosenPsychic:4623 · lockCostOfChosen:4638 · hyperPerChosenCost:4649 · equipChosenWeapon:4654 · attachGear:4679 · buzzRenda:4709 · upToTimes:4749 · magibomber:4759 · attachSelfToAttacker:4793 · lookAttachAura:4798 · grPerOtherAura:4834 · moveAura:4843 · grPerExcess:4849 · recastSelf:4854 · kirikoSpells:4860 · jojoMax:4900 · magiFight:4908 · auraFromGrave:4914 · blockedFoeDown:4920 · revealUntilDestroySmaller:4925 · tapManaQuake:4936 · revealFoePickBury:4960 · budgetPutFromManaGrave:4975 · revealAllRacePutOne:4999 · holdInHyperspatial:5024 · returnHeld:5029 · equipFromHyper:5037 · chooseRace:5063 · revealSpellsUnderSelf:5081 · castSpellUnderSelf:5093 · sabakiZ:5111 · tamaseedsBecomeCreatures:5117 · zeronLink:5120 · zeronBirth:5129 · zeroFoePower:5143 · civBury:5146 · buryOrdered:5171 · voidChoice:5186 · voidPut:5222 · crossSelf:5235 · mustAttackDestroy:5237 · underShield:5244 · crossToEvent:5262 · recross:5266 · yobinionFor:5281 · evolveOntoSelf:5292 · launcherE:5319 · lockAllBut:5344 · manual:5362 · extraTurn:5374 · skipRestOfTurn:5379 · ownerTopOrBottom:5388 · chooseName:5401 · useOnce:5421 · zoneGate:5426 · dSwitchFlip:5428 · winGame:5434 · breakShields:5438 · selfAction:5441 · turnStatic:5498 · playFree:5526 · cancelAttack:5543 · flipSelf:5550 · destroyTopCard:5573 · splitFate:5588 · castSelfTwin:5619 · castOwnTwin:5624 · atNextTurnStart:5643 · atTurnEnd:5644 · useAbilityOf:5657 · godLink:5695 · godUnlink:5710 · swapGraveMana:5728 · shieldForce:5737 · dynamo:5753 · shieldPlus:5764 · handPlay:5806 · revealTopUse:5842 · ninjaChange:5932 · payMana:5952 · nextUseDiscount:5963 · reorderGr:5966 · peekTopVivid:5979 · auraFromMana:5997 · gatherAuras:6011 · moveAuraToOtherGr:6012 · destroyHostAfterBlock:6032 · revealDistinctRaces:6041 · chooseUntap:6061 · countOlUse:6074 · grSummon:6082 · afterAttack:6093 · unlockHyper:6101 · drawWhenDestroyed:6106 · protectBelowChosen:6110 · ownerChoose:6117 · deckSpellDuel:6129 · stealSpells:6158 · noUntapWhileSource:6180 · pickEachCivFromGrave:6185 · revealMatching:6205 · doubleNextEnterTrigger:6228 · borrowAbilities:6231 · bottomThenEvolveSelf:6239 · skipNextUntap:6249 · shuffleElement:6252 · chooseNumber:6265 · lookAtHand:6275 · tapOrUntap:6280 · millFoeUntilCreature:6298 · civPick:6320 · echoFoeHand:6355 · popcorn:6385 · duelistLink:6410 · foeManaZero:6438 · breakAllButChosen:6441 · markLeaveIfAttacked:6447 · bottomAndRevive:6450 · revealPerHit:6467 · holdTappedBySource:6474 · unblockedDynamoBreak:6477 · revealSpellToCast:6481 · foePicksMyHand:6498 · deckSameNameForChosen:6510 · colorlessExtraBreak:6515 · revealPick:6522 · handUnderCreature:6551 · formerAurasToHand:6565 · grPickSummon:6568 · formerUnderToHand:6587 · foeBuryFaceUp:6590 · loseGame:6609 · putSelfFromHand:6612 · fight:6615 · fightPair:6624 · gachinko:6661 · flipShieldFace:6687 · forceBlock:6693 · conditional:6697 · chooseOne:6702 · lookAtTop:6736 · pickAttackTarget:6739 · redirectAttack:6755 · putSelfOnto:6770 · becomeChosen:6783 · lockAttackUpToChosenCost:6792 · enterFromGrave:6799 · castManaTwins:6802 · mekuraidDone:6838 · powerMod:6844 · grantKeyword:6866 · move:6887 · ownerSacrifice:6889 · bounce:6894 · toHand:6895 · shieldToHand:6896 · graveyardToHand:6897 · toMana:6898 · toGraveyard:6899 · toShield:6900 · toDeckBottom:6901 · toDeckTop:6902 · putIntoBattle:6903 · destroy:6905 · ignoreStayThisTurn:6913 · tap:6916 · untap:6922 · turnFaceDown:6929 · putSelfIntoBattle:6934 · warpSummon:6941 · shuffleDeck:6953 · graveToDeckBottom:6960 · keepOneEachToDeck:6983 · graveyardToDeck:7034 · refreshHandShields:7064 · selfUnder:7095 · underOrShieldPile:7108 · revealTopUseOr:7156 · peekTopUse:7173 · revealTopCard:7208 · playRevealed:7265 · soulRaid:7288 · removeOwnSeals:7290 · equipEvolveLink:7292 · awakenLink:7295 · shieldGamble:7298 · playFromHandFree:7318

### execMove
abyss:7470 · battle:7479 · under:7499 · deckTop:7502 · deckBottom:7514 · shieldTop:7516

### emit
CARD_DRAWN:8424 · CREATURE_SUMMONED:8430 · CREATURE_DESTROYED:8522 · CARD_MOVED:8571 · CREATURE_LEFT:8610 · ATTACK_DECLARED:8622 · CREATURE_TAPPED:8647 · SHIELD_LEFT:8658 · UNDER_LEFT:8673 · CARD_TARGETED:8680 · BLOCKED:8687 · BATTLE_WON:8700 · TURN_STARTED:8715 · TURN_ENDED:8718 · BROKE_SHIELDS:8721 · SHIELD_BROKEN:8728 · SHIELD_ADDED:8733 · CARD_DISCARDED:8739 · CARD_PLAYED:8759 · SPELL_CAST:8768

