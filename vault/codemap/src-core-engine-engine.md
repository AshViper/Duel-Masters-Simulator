---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10793行）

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
- L10788 **export** fn `cancelableSource`

## メソッド

- L385 `handle`
- L513 `manualMoveByRule`
- L553 `manual`
- L561 `nextPhase`
- L568 `enterPhase`
- L574 `runPhase`
- L723 `turnSwitch`
- L781 `chargeMana`
- L794 `auraAttached`
- L804 `playCard`
- L919 `picksOwnShields`
- L925 `playAlt`
- L945 `payAlt`
- L1035 `battleBonus`
- L1054 `attack`
- L1092 `respond`
- L1115 `run`
- L1151 `insertFront`
- L1155 `flushTriggers`
- L1176 `faceDownUntapped`
- L1180 `offerHandTriggers`
- L1237 `pickManaToUntap`
- L1253 `gateCandidates`
- L1260 `gateReady`
- L1270 `fireZoneGates`
- L1286 `execZoneGate`
- L1329 `addTrigger`
- L1334 `execPickTrigger`
- L1360 `takeResponse`
- L1367 `holdDiscard`
- L1380 `noteUse`
- L1385 `effectTasks`
- L1390 `exec`
- L3115 `hasShieldTrigger`
- L3121 `execShieldTrigger`
- L3181 `spellTriggerGranted`
- L3188 `chosenCount`
- L3195 `conditionalTrigger`
- L3204 `execAttackSwap`
- L3288 `carryAttackCount`
- L3297 `stackFromBattle`
- L3328 `execCommandUnseal`
- L3385 `finalField`
- L3391 `sealsLocked`
- L3400 `sealCard`
- L3419 `afterSealRemoved`
- L3447 `crossGear`
- L3454 `godLinkHeads`
- L3473 `linkGod`
- L3484 `checkForcedAttack`
- L3490 `gearFromUnder`
- L3507 `godHead`
- L3511 `execLeave`
- L4031 `payCandidates`
- L4093 `discardingPlayer`
- L4099 `execEffect`
- L8481 `useFree`
- L8528 `playFree`
- L8564 `becomeTopCreature`
- L8583 `execMove`
- L8725 `popTop`
- L8748 `faceUpShields`
- L8754 `removeFromShield`
- L8772 `placeOnShield`
- L8795 `putUnder`
- L8823 `deckLookReplaced`
- L8830 `underPlaced`
- L8836 `fireHyperspatialTriggers`
- L8851 `setTapped`
- L8860 `moveTo`
- L8870 `putEvolutionFree`
- L8917 `evolveTask`
- L8921 `putIntoBattle`
- L8943 `lookAtTop`
- L9111 `awakenLink`
- L9155 `equipEvolveLink`
- L9191 `splitGodLink`
- L9203 `unlink`
- L9225 `removeOwnSeals`
- L9260 `soulRaid`
- L9293 `stacked`
- L9301 `withTargets`
- L9498 `abilityTasks`
- L9514 `fireElementEntered`
- L9524 `doublesLeave`
- L9531 `turnTriggers`
- L9541 `superTriggerLocked`
- L9545 `triggerFrom`
- L9616 `addSimultaneousSubject`
- L9628 `untapCreature`
- L9644 `graveWatchers`
- L9648 `awake`
- L9653 `triggerOthers`
- L9661 `whoMatches`
- L9666 `emit`
- L10059 `random`
- L10065 `shuffle`
- L10080 `topOfDeck`
- L10085 `draw`
- L10147 `deckToGrave`
- L10157 `shieldStays`
- L10161 `moveCard`
- L10479 `deckLockedBy`
- L10484 `checkStateBased`
- L10549 `gameOver`
- L10575 `sendUnderToDeckBottom`
- L10590 `avertLossFromHand`
- L10613 `avertLossDestroySelf`
- L10668 `avertLossDestroyOwn`
- L10714 `avertLossUnder`
- L10730 `avertLoss`
- L10774 `name`
- L10782 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:389 · CROSS:391 · HYPERIZE:404 · CANCEL_EFFECT:413 · CONCEDE:423 · MANUAL_MOVE:426 · MANUAL_TAP:437 · MANUAL_DRAW:442 · MANUAL_SHUFFLE:447 · MANUAL_POWER:452 · MANUAL_LOG:457 · NEXT_PHASE:467 · END_TURN:470 · CHARGE_MANA:473 · PLAY_CARD:475 · ATTACK:478 · TAP_ABILITY:480

### runPhase
start:581 · draw:668 · end:678

### exec
phase:1393 · elseMana:1397 · costPick:1407 · turnSwitch:1429 · effect:1433 · denyTriggers:1470 · confirmOptional:1490 · castSpell:1510 · spellToGrave:1628 · enterBattle:1827 · leave:2220 · commandUnseal:2228 · attackSwap:2231 · attackSwapOrder:2234 · pickTrigger:2247 · stepTrigger:2250 · abilityEnd:2275 · kirifudash:2278 · attackEnd:2294 · linkRelease:2337 · hyperize:2355 · blockStep:2376 · attackResolve:2407 · directAttack:2436 · battle:2442 · battleWon:2683 · beforeBreak:2687 · breakShields:2699 · shieldTrigger:3092 · orderShieldTriggers:3095

### execLeave
stay:3655 · foeTopParity:3658 · discardSelf:3676 · effects:3679 · flipSource:3682 · foeBreaksShield:3688 · releaseCellToHyper:3692 · tapSource:3705 · tapSelf:3708 · underSource:3711 · millCheck:3714 · shedUnder:3726 · underToDeckBottom:3741 · gearBack:3751 · awakenSelf:3761 · unflip:3764 · shedTop:3778 · seal:3792 · escape:3801 · selfToMana:3811 · destroySelf:3814 · shieldToGrave:3817 · forbiddenCores:3832 · detachGear:3842 · faceUpShieldDown:3847 · faceUpShieldToGrave:3858 · avertCost:3876 · payCards:3909 · destroyOther:3948

### execEffect
draw:4109 · addManaFromDeck:4142 · addShieldFromDeck:4144 · choose:4152 · nextSummonDiscount:4157 · sealSelf:4168 · sealToDeckBottom:4171 · useTopIfNamed:4178 · eachChosen:4193 · openPack:4200 · swapShieldsDeck:4231 · castleToHand:4248 · enterOnCards:4263 · grSideways:4278 · grTopToMana:4285 · drawPerManaCivThenBottom:4292 · drawExtra:4300 · peekTopPlay:4303 · manaThenReveal:4315 · gStrikeUsed:4332 · kingCombine:4335 · gachinkoPlay:4347 · twinSpellsThenEnter:4369 · swapElementMana:4391 · markUsed:4418 · deckTopTo:4423 · revealUntilSameCost:4497 · discardRandom:4519 · discardSwap:4563 · faceDownShieldCards:4589 · topTwoAsShield:4599 · fightEach:4614 · payTopCard:4625 · paidSummon:4656 · searchEvolveOntoSource:4711 · revealTopMulticolor:4731 · kingSpellDone:4738 · destroyDuplicates:4742 · seal:4760 · repeatSummonTriggers:4764 · parityLock:4771 · stackTwo:4781 · linkGods:4803 · lockSpellCost:4827 · gachinkoRepeat:4837 · revealDistinctTypes:4869 · markUsed:4890 · lockSpellCiv:4893 · graveAuraByDestroyedCost:4910 · grTopToBottom:4927 · untapFormerUnder:4939 · underRandomToGrave:4943 · discardUnder:4957 · optional:5023 · opponentMay:5033 · sBack:5037 · ifChosen:5048 · repeat:5053 · chooseDest:5091 · revealTopAll:5111 · revealUntil:5138 · revealPairByDiscard:5202 · returnThisSpell:5212 · soulRelease:5215 · winIfLastUnder:5233 · extraTurnPerTop:5241 · moveUnderMany:5248 · revealTopLure:5284 · markCreature:5312 · swapShieldDeckTop:5316 · splitPiles:5343 · raceTopThree:5367 · tuckUnder:5397 · flipAll:5414 · flipChosenPsychic:5425 · lockCostOfChosen:5440 · hyperPerChosenCost:5451 · equipChosenWeapon:5456 · attachGear:5481 · buzzRenda:5511 · upToTimes:5551 · magibomber:5561 · attachSelfToAttacker:5595 · lookAttachAura:5600 · grPerOtherAura:5636 · moveAura:5645 · grPerExcess:5652 · recastSelf:5657 · kirikoSpells:5670 · jojoMax:5710 · magiFight:5718 · auraFromGrave:5724 · blockedFoeDown:5730 · revealUntilDestroySmaller:5735 · tapManaQuake:5746 · revealFoePickBury:5770 · budgetPutFromManaGrave:5785 · revealAllRacePutOne:5809 · holdInHyperspatial:5834 · returnHeld:5839 · equipFromHyper:5847 · chooseRace:5873 · revealSpellsUnderSelf:5895 · castSpellUnderSelf:5907 · sabakiZ:5925 · tamaseedsBecomeCreatures:5931 · zeronLink:5934 · zeronBirth:5943 · zeroFoePower:5957 · civBury:5960 · buryOrdered:5985 · voidChoice:6000 · voidPut:6036 · crossSelf:6049 · mustAttackDestroy:6051 · underShield:6058 · crossToEvent:6076 · recross:6080 · yobinionFor:6095 · evolveOntoSelf:6106 · launcherE:6133 · thrillingThree:6164 · lockAllBut:6172 · manual:6190 · extraTurn:6202 · foeTopCost:6209 · addRaceTurn:6218 · ifTopAll:6229 · flipAnyOwn:6236 · chosenOnTop:6247 · skipRestOfTurn:6252 · ownerTopOrBottom:6261 · chooseName:6274 · useOnce:6294 · zoneGate:6299 · dSwitchFlip:6301 · janken:6307 · evolvePerOwn:6346 · drawByIllustrator:6363 · putPerOwnCost:6377 · winGame:6386 · breakShields:6390 · selfAction:6393 · turnStatic:6457 · unlinkGod:6486 · playFree:6505 · cancelAttack:6524 · flipSelf:6534 · destroyTopCard:6558 · skipBattle:6576 · swapHandMana:6579 · redrawHand:6591 · splitFate:6601 · castSelfTwin:6632 · castOwnTwin:6637 · atNextTurnStart:6656 · atTurnEnd:6657 · useAbilityOf:6661 · godLink:6706 · godUnlink:6721 · swapGraveMana:6732 · shieldForce:6741 · dynamo:6757 · shieldPlus:6768 · handPlay:6810 · revealTopUse:6846 · ninjaChange:6936 · payMana:6956 · nextUseDiscount:6968 · reorderGr:6971 · peekTopVivid:6984 · auraFromMana:7002 · gatherAuras:7016 · moveAuraToOtherGr:7017 · destroyHostAfterBlock:7037 · revealDistinctRaces:7046 · chooseUntap:7066 · countOlUse:7079 · grSummon:7087 · afterAttack:7098 · unlockHyper:7106 · drawWhenDestroyed:7111 · protectBelowChosen:7115 · ownerChoose:7122 · deckSpellDuel:7134 · stealSpells:7163 · noUntapWhileSource:7185 · pickEachCivFromGrave:7190 · revealMatching:7210 · doubleNextEnterTrigger:7235 · borrowAbilities:7238 · bottomThenEvolveSelf:7246 · skipNextUntap:7256 · shuffleElement:7263 · chooseNumber:7276 · numberFromChosen:7286 · lookAtHand:7291 · tapOrUntap:7296 · millFoeUntilCreature:7314 · civPick:7336 · echoFoeHand:7371 · popcorn:7401 · duelistLink:7426 · foeManaZero:7454 · breakAllButChosen:7457 · markLeaveIfAttacked:7463 · openToAttack:7466 · lockPair:7469 · bottomAndRevive:7476 · revealPerHit:7493 · holdTappedBySource:7500 · unblockedDynamoBreak:7503 · revealSpellToCast:7507 · foePicksMyHand:7524 · deckSameNameForChosen:7536 · colorlessExtraBreak:7541 · revealPick:7548 · handUnderCreature:7578 · formerAurasToHand:7592 · grPickSummon:7595 · formerUnderToHand:7614 · foeBuryFaceUp:7618 · putDragheartCreature:7637 · announce:7653 · loseGame:7656 · putSelfFromHand:7659 · fight:7662 · fightPair:7671 · gachinko:7708 · flipShieldFace:7736 · destroyAttackTarget:7742 · uncrossAll:7747 · millDestroyCheaper:7751 · crossFormerGears:7760 · askDiscardShield:7767 · swapBlocker:7776 · gearAndHost:7784 · forceBlock:7794 · conditional:7803 · chooseOne:7808 · lookAtTop:7842 · pickAttackTarget:7845 · redirectAttack:7861 · putSelfOnto:7876 · becomeChosen:7889 · lockAttackUpToChosenCost:7898 · enterFromGrave:7905 · castManaTwins:7908 · mekuraidDone:7944 · powerMod:7950 · grantKeyword:7973 · move:7999 · foeTappedToPile:8005 · millUntil:8011 · ownerSacrifice:8021 · bounce:8026 · toHand:8027 · shieldToHand:8028 · graveyardToHand:8029 · toMana:8030 · toGraveyard:8031 · toShield:8032 · toDeckBottom:8033 · toDeckTop:8034 · putIntoBattle:8035 · destroy:8037 · ignoreStayThisTurn:8048 · tap:8051 · untap:8057 · turnFaceDown:8064 · putSelfIntoBattle:8069 · warpSummon:8076 · shuffleDeck:8088 · graveToDeckBottom:8095 · keepOneEachToDeck:8118 · graveyardToDeck:8169 · refreshHandShields:8200 · selfUnder:8231 · underOrShieldPile:8244 · revealTopUseOr:8292 · peekTopUse:8309 · revealTopCard:8344 · playRevealed:8401 · soulRaid:8425 · removeOwnSeals:8427 · equipEvolveLink:8429 · awakenLink:8432 · shieldGamble:8435 · playFromHandFree:8455

### execMove
abyss:8628 · battle:8637 · under:8657 · deckTop:8660 · deckBottom:8672 · shieldTop:8674

### emit
CARD_DRAWN:9672 · CREATURE_SUMMONED:9678 · CREATURE_DESTROYED:9772 · CARD_MOVED:9823 · CREATURE_LEFT:9862 · ATTACK_DECLARED:9874 · CREATURE_TAPPED:9905 · SHIELD_LEFT:9920 · UNDER_LEFT:9935 · CARD_TARGETED:9942 · BLOCKED:9949 · BATTLE_WON:9963 · TURN_STARTED:9979 · TURN_ENDED:9982 · BROKE_SHIELDS:9985 · SHIELD_BROKEN:9993 · SHIELD_ADDED:9998 · CARD_DISCARDED:10005 · CARD_PLAYED:10032 · SPELL_CAST:10042

