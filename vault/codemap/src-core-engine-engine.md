---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10882行）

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
- L10877 **export** fn `cancelableSource`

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
- L3149 `hasShieldTrigger`
- L3155 `execShieldTrigger`
- L3215 `spellTriggerGranted`
- L3222 `chosenCount`
- L3229 `conditionalTrigger`
- L3238 `execAttackSwap`
- L3322 `carryAttackCount`
- L3331 `stackFromBattle`
- L3362 `execCommandUnseal`
- L3419 `finalField`
- L3425 `sealsLocked`
- L3434 `sealCard`
- L3453 `afterSealRemoved`
- L3481 `crossGear`
- L3488 `godLinkHeads`
- L3507 `linkGod`
- L3518 `checkForcedAttack`
- L3524 `gearFromUnder`
- L3541 `godHead`
- L3545 `execLeave`
- L4065 `payCandidates`
- L4127 `discardingPlayer`
- L4133 `execEffect`
- L8571 `useFree`
- L8618 `playFree`
- L8654 `becomeTopCreature`
- L8673 `execMove`
- L8815 `popTop`
- L8838 `faceUpShields`
- L8844 `removeFromShield`
- L8862 `placeOnShield`
- L8885 `putUnder`
- L8913 `deckLookReplaced`
- L8920 `underPlaced`
- L8926 `fireHyperspatialTriggers`
- L8941 `setTapped`
- L8950 `moveTo`
- L8960 `putEvolutionFree`
- L9007 `evolveTask`
- L9011 `putIntoBattle`
- L9033 `lookAtTop`
- L9201 `awakenLink`
- L9245 `equipEvolveLink`
- L9281 `splitGodLink`
- L9293 `unlink`
- L9315 `removeOwnSeals`
- L9350 `soulRaid`
- L9383 `stacked`
- L9391 `withTargets`
- L9589 `abilityTasks`
- L9605 `fireElementEntered`
- L9615 `doublesLeave`
- L9622 `turnTriggers`
- L9632 `superTriggerLocked`
- L9636 `triggerFrom`
- L9707 `addSimultaneousSubject`
- L9719 `untapCreature`
- L9735 `graveWatchers`
- L9739 `awake`
- L9744 `triggerOthers`
- L9752 `whoMatches`
- L9757 `emit`
- L10147 `random`
- L10153 `shuffle`
- L10168 `topOfDeck`
- L10173 `draw`
- L10235 `deckToGrave`
- L10245 `shieldStays`
- L10249 `moveCard`
- L10568 `deckLockedBy`
- L10573 `checkStateBased`
- L10638 `gameOver`
- L10664 `sendUnderToDeckBottom`
- L10679 `avertLossFromHand`
- L10702 `avertLossDestroySelf`
- L10757 `avertLossDestroyOwn`
- L10803 `avertLossUnder`
- L10819 `avertLoss`
- L10863 `name`
- L10871 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:389 · CROSS:391 · HYPERIZE:404 · CANCEL_EFFECT:413 · CONCEDE:423 · MANUAL_MOVE:426 · MANUAL_TAP:437 · MANUAL_DRAW:442 · MANUAL_SHUFFLE:447 · MANUAL_POWER:452 · MANUAL_LOG:457 · NEXT_PHASE:467 · END_TURN:470 · CHARGE_MANA:473 · PLAY_CARD:475 · ATTACK:478 · TAP_ABILITY:480

### runPhase
start:581 · draw:668 · end:678

### exec
phase:1393 · elseMana:1397 · costPick:1407 · turnSwitch:1429 · effect:1433 · denyTriggers:1470 · confirmOptional:1490 · castSpell:1510 · spellToGrave:1628 · enterBattle:1833 · leave:2226 · commandUnseal:2234 · attackSwap:2237 · attackSwapOrder:2240 · pickTrigger:2253 · stepTrigger:2256 · abilityEnd:2281 · kirifudash:2284 · attackEnd:2300 · linkRelease:2343 · hyperize:2361 · blockStep:2382 · attackResolve:2413 · directAttack:2442 · battle:2448 · battleWon:2692 · beforeBreak:2696 · breakShields:2708 · shieldTrigger:3126 · orderShieldTriggers:3129

### execLeave
stay:3689 · foeTopParity:3692 · discardSelf:3710 · effects:3713 · flipSource:3716 · foeBreaksShield:3722 · releaseCellToHyper:3726 · tapSource:3739 · tapSelf:3742 · underSource:3745 · millCheck:3748 · shedUnder:3760 · underToDeckBottom:3775 · gearBack:3785 · awakenSelf:3795 · unflip:3798 · shedTop:3812 · seal:3826 · escape:3835 · selfToMana:3845 · destroySelf:3848 · shieldToGrave:3851 · forbiddenCores:3866 · detachGear:3876 · faceUpShieldDown:3881 · faceUpShieldToGrave:3892 · avertCost:3910 · payCards:3943 · destroyOther:3982

### execEffect
draw:4143 · addManaFromDeck:4176 · addShieldFromDeck:4178 · choose:4186 · nextSummonDiscount:4191 · sealSelf:4202 · sealToDeckBottom:4205 · useTopIfNamed:4212 · eachChosen:4227 · openPack:4234 · swapShieldsDeck:4265 · castleToHand:4282 · enterOnCards:4297 · grSideways:4312 · grTopToMana:4319 · drawPerManaCivThenBottom:4326 · drawExtra:4334 · peekTopPlay:4337 · manaThenReveal:4349 · gStrikeUsed:4366 · kingCombine:4369 · gachinkoPlay:4381 · twinSpellsThenEnter:4403 · swapElementMana:4425 · markUsed:4452 · deckTopTo:4457 · revealUntilSameCost:4531 · discardRandom:4553 · discardSwap:4597 · faceDownShieldCards:4623 · topTwoAsShield:4633 · fightEach:4648 · offerTrigger:4659 · payTopCard:4662 · paidSummon:4694 · searchEvolveOntoSource:4749 · revealTopMulticolor:4769 · kingSpellDone:4776 · destroyDuplicates:4780 · seal:4798 · repeatSummonTriggers:4802 · parityLock:4809 · stackTwo:4819 · linkGods:4841 · lockSpellCost:4865 · gachinkoRepeat:4875 · revealDistinctTypes:4907 · markUsed:4928 · lockSpellCiv:4931 · graveAuraByDestroyedCost:4948 · grTopToBottom:4965 · untapFormerUnder:4977 · underRandomToGrave:4981 · discardUnder:4995 · optional:5061 · opponentMay:5071 · sBack:5075 · ifChosen:5086 · repeat:5091 · chooseDest:5129 · revealTopAll:5149 · revealUntil:5176 · revealPairByDiscard:5240 · returnThisSpell:5250 · soulRelease:5253 · winIfLastUnder:5271 · extraTurnPerTop:5279 · moveUnderMany:5286 · revealTopLure:5322 · markCreature:5350 · swapShieldDeckTop:5354 · splitPiles:5381 · raceTopThree:5405 · tuckUnder:5435 · flipAll:5452 · flipChosenPsychic:5463 · lockCostOfChosen:5478 · hyperPerChosenCost:5489 · equipChosenWeapon:5494 · attachGear:5519 · buzzRenda:5549 · upToTimes:5589 · magibomber:5599 · attachSelfToAttacker:5633 · lookAttachAura:5638 · grPerOtherAura:5674 · moveAura:5683 · grPerExcess:5690 · recastSelf:5695 · kirikoSpells:5708 · jojoMax:5748 · magiFight:5756 · auraFromGrave:5762 · blockedFoeDown:5768 · revealUntilDestroySmaller:5773 · tapManaQuake:5784 · revealFoePickBury:5808 · budgetPutFromManaGrave:5823 · revealAllRacePutOne:5847 · holdInHyperspatial:5872 · returnHeld:5877 · equipFromHyper:5885 · chooseRace:5911 · revealSpellsUnderSelf:5933 · castSpellUnderSelf:5945 · sabakiZ:5963 · tamaseedsBecomeCreatures:5969 · zeronLink:5972 · zeronBirth:5981 · zeroFoePower:5995 · civBury:5998 · buryOrdered:6023 · voidChoice:6038 · voidPut:6074 · crossSelf:6087 · mustAttackDestroy:6089 · underShield:6096 · crossToEvent:6114 · recross:6118 · yobinionFor:6133 · evolveOntoSelf:6144 · launcherE:6171 · returnBattlers:6202 · stripAllUnder:6208 · shuffleShields:6218 · returnUnderOfChosen:6230 · deckUnderChosen:6240 · thrillingThree:6253 · lockAllBut:6261 · manual:6279 · extraTurn:6291 · foeTopCost:6298 · addRaceTurn:6307 · ifTopAll:6318 · flipAnyOwn:6325 · chosenOnTop:6336 · skipRestOfTurn:6341 · ownerTopOrBottom:6350 · chooseName:6363 · useOnce:6383 · zoneGate:6388 · dSwitchFlip:6390 · janken:6396 · evolvePerOwn:6435 · drawByIllustrator:6452 · putPerOwnCost:6466 · winGame:6475 · breakShields:6479 · selfAction:6482 · turnStatic:6546 · unlinkGod:6575 · playFree:6594 · cancelAttack:6613 · flipSelf:6623 · destroyTopCard:6647 · skipBattle:6665 · swapHandMana:6668 · redrawHand:6680 · splitFate:6690 · castSelfTwin:6721 · castOwnTwin:6726 · atNextTurnStart:6745 · atTurnEnd:6746 · useAbilityOf:6750 · godLink:6795 · godUnlink:6810 · swapGraveMana:6821 · shieldForce:6830 · dynamo:6846 · shieldPlus:6857 · handPlay:6899 · revealTopUse:6935 · ninjaChange:7025 · payMana:7045 · nextUseDiscount:7057 · reorderGr:7060 · peekTopVivid:7073 · auraFromMana:7091 · gatherAuras:7105 · moveAuraToOtherGr:7106 · destroyHostAfterBlock:7126 · revealDistinctRaces:7135 · chooseUntap:7155 · countOlUse:7168 · grSummon:7176 · afterAttack:7187 · unlockHyper:7195 · drawWhenDestroyed:7200 · protectBelowChosen:7204 · ownerChoose:7211 · deckSpellDuel:7223 · stealSpells:7252 · noUntapWhileSource:7274 · pickEachCivFromGrave:7279 · revealMatching:7299 · doubleNextEnterTrigger:7324 · borrowAbilities:7327 · bottomThenEvolveSelf:7335 · skipNextUntap:7345 · shuffleElement:7352 · chooseNumber:7365 · numberFromChosen:7375 · lookAtHand:7380 · tapOrUntap:7385 · millFoeUntilCreature:7403 · civPick:7425 · echoFoeHand:7460 · popcorn:7490 · duelistLink:7515 · foeManaZero:7543 · breakAllButChosen:7546 · markLeaveIfAttacked:7552 · openToAttack:7555 · lockPair:7558 · bottomAndRevive:7565 · revealPerHit:7582 · holdTappedBySource:7589 · unblockedDynamoBreak:7592 · revealSpellToCast:7596 · foePicksMyHand:7613 · deckSameNameForChosen:7625 · colorlessExtraBreak:7630 · revealPick:7637 · handUnderCreature:7667 · formerAurasToHand:7681 · grPickSummon:7684 · formerUnderToHand:7703 · foeBuryFaceUp:7707 · putDragheartCreature:7726 · announce:7742 · loseGame:7745 · putSelfFromHand:7748 · fight:7751 · fightPair:7760 · gachinko:7797 · flipShieldFace:7825 · destroyAttackTarget:7831 · uncrossAll:7836 · millDestroyCheaper:7840 · crossFormerGears:7849 · askDiscardShield:7856 · swapBlocker:7865 · gearAndHost:7873 · forceBlock:7883 · conditional:7892 · chooseOne:7897 · lookAtTop:7931 · pickAttackTarget:7934 · redirectAttack:7950 · putSelfOnto:7965 · becomeChosen:7978 · lockAttackUpToChosenCost:7987 · enterFromGrave:7994 · castManaTwins:7997 · mekuraidDone:8033 · powerMod:8039 · grantKeyword:8062 · move:8088 · foeTappedToPile:8094 · millUntil:8100 · ownerSacrifice:8110 · bounce:8115 · toHand:8116 · shieldToHand:8117 · graveyardToHand:8118 · toMana:8119 · toGraveyard:8120 · toShield:8121 · toDeckBottom:8122 · toDeckTop:8123 · putIntoBattle:8124 · destroy:8126 · ignoreStayThisTurn:8137 · tap:8140 · untap:8147 · turnFaceDown:8154 · putSelfIntoBattle:8159 · warpSummon:8166 · shuffleDeck:8178 · graveToDeckBottom:8185 · keepOneEachToDeck:8208 · graveyardToDeck:8259 · refreshHandShields:8290 · selfUnder:8321 · underOrShieldPile:8334 · revealTopUseOr:8382 · peekTopUse:8399 · revealTopCard:8434 · playRevealed:8491 · soulRaid:8515 · removeOwnSeals:8517 · equipEvolveLink:8519 · awakenLink:8522 · shieldGamble:8525 · playFromHandFree:8545

### execMove
abyss:8718 · battle:8727 · under:8747 · deckTop:8750 · deckBottom:8762 · shieldTop:8764

### emit
CARD_DRAWN:9763 · CREATURE_SUMMONED:9769 · CREATURE_DESTROYED:9863 · CARD_MOVED:9914 · CREATURE_LEFT:9954 · ATTACK_DECLARED:9966 · CREATURE_TAPPED:9997 · SHIELD_LEFT:10012 · UNDER_LEFT:10027 · CARD_TARGETED:10034 · BLOCKED:10041 · BATTLE_WON:10050 · TURN_STARTED:10067 · TURN_ENDED:10070 · BROKE_SHIELDS:10073 · SHIELD_BROKEN:10081 · SHIELD_ADDED:10086 · CARD_DISCARDED:10093 · CARD_PLAYED:10120 · SPELL_CAST:10130

