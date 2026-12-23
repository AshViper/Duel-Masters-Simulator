---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10422行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L120 **export** interface `ApplyResult`
- L125 **export** fn `applyAction`
- L129 fn `applyOne`
- L144 **export** class `IllegalAction`
- L146 interface `Response`
- L218 **export** fn `describeTrigger`
- L228 **export** interface `PendingEffectItem`
- L240 **export** fn `pendingEffectList`
- L266 fn `civAssignable`
- L283 fn `bindSubjectFilters`
- L317 fn `bindCondition`
- L324 fn `bindEvent`
- L359 fn `bindChosen`
- L368 **export** class `Ctx`
- L10417 **export** fn `cancelableSource`

## メソッド

- L381 `handle`
- L506 `manualMoveByRule`
- L546 `manual`
- L554 `nextPhase`
- L561 `enterPhase`
- L567 `runPhase`
- L716 `turnSwitch`
- L774 `chargeMana`
- L787 `auraAttached`
- L797 `playCard`
- L911 `picksOwnShields`
- L917 `playAlt`
- L937 `payAlt`
- L1027 `battleBonus`
- L1046 `attack`
- L1084 `respond`
- L1107 `run`
- L1143 `insertFront`
- L1147 `flushTriggers`
- L1168 `faceDownUntapped`
- L1172 `offerHandTriggers`
- L1229 `pickManaToUntap`
- L1245 `gateCandidates`
- L1252 `gateReady`
- L1262 `fireZoneGates`
- L1278 `execZoneGate`
- L1321 `addTrigger`
- L1326 `execPickTrigger`
- L1352 `takeResponse`
- L1359 `holdDiscard`
- L1372 `noteUse`
- L1377 `effectTasks`
- L1382 `exec`
- L2974 `hasShieldTrigger`
- L2980 `execShieldTrigger`
- L3040 `spellTriggerGranted`
- L3047 `chosenCount`
- L3054 `conditionalTrigger`
- L3063 `execAttackSwap`
- L3147 `carryAttackCount`
- L3156 `stackFromBattle`
- L3187 `execCommandUnseal`
- L3244 `finalField`
- L3250 `sealsLocked`
- L3259 `sealCard`
- L3278 `afterSealRemoved`
- L3306 `crossGear`
- L3313 `godLinkHeads`
- L3330 `linkGod`
- L3341 `checkForcedAttack`
- L3347 `gearFromUnder`
- L3364 `godHead`
- L3368 `execLeave`
- L3880 `payCandidates`
- L3938 `discardingPlayer`
- L3944 `execEffect`
- L8172 `useFree`
- L8219 `playFree`
- L8255 `becomeTopCreature`
- L8274 `execMove`
- L8416 `popTop`
- L8439 `faceUpShields`
- L8445 `removeFromShield`
- L8463 `placeOnShield`
- L8486 `putUnder`
- L8514 `deckLookReplaced`
- L8521 `underPlaced`
- L8527 `fireHyperspatialTriggers`
- L8542 `setTapped`
- L8551 `moveTo`
- L8561 `putEvolutionFree`
- L8608 `evolveTask`
- L8612 `putIntoBattle`
- L8634 `lookAtTop`
- L8793 `awakenLink`
- L8837 `equipEvolveLink`
- L8872 `unlink`
- L8894 `removeOwnSeals`
- L8929 `soulRaid`
- L8962 `stacked`
- L8970 `withTargets`
- L9150 `abilityTasks`
- L9166 `fireElementEntered`
- L9176 `doublesLeave`
- L9183 `turnTriggers`
- L9193 `superTriggerLocked`
- L9197 `triggerFrom`
- L9267 `addSimultaneousSubject`
- L9279 `untapCreature`
- L9295 `graveWatchers`
- L9299 `awake`
- L9304 `triggerOthers`
- L9312 `whoMatches`
- L9317 `emit`
- L9708 `random`
- L9714 `shuffle`
- L9729 `topOfDeck`
- L9734 `draw`
- L9796 `deckToGrave`
- L9806 `shieldStays`
- L9810 `moveCard`
- L10117 `deckLockedBy`
- L10122 `checkStateBased`
- L10187 `gameOver`
- L10213 `sendUnderToDeckBottom`
- L10228 `avertLossFromHand`
- L10251 `avertLossDestroySelf`
- L10297 `avertLossDestroyOwn`
- L10343 `avertLossUnder`
- L10359 `avertLoss`
- L10403 `name`
- L10411 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:385 · CROSS:387 · HYPERIZE:400 · CANCEL_EFFECT:409 · CONCEDE:419 · MANUAL_MOVE:422 · MANUAL_TAP:433 · MANUAL_DRAW:438 · MANUAL_SHUFFLE:443 · MANUAL_POWER:448 · MANUAL_LOG:453 · NEXT_PHASE:463 · END_TURN:466 · CHARGE_MANA:469 · PLAY_CARD:471 · ATTACK:474 · TAP_ABILITY:476

### runPhase
start:574 · draw:661 · end:671

### exec
phase:1385 · elseMana:1389 · costPick:1399 · turnSwitch:1421 · effect:1425 · denyTriggers:1462 · confirmOptional:1482 · castSpell:1502 · spellToGrave:1620 · enterBattle:1808 · leave:2173 · commandUnseal:2176 · attackSwap:2179 · attackSwapOrder:2182 · pickTrigger:2195 · stepTrigger:2198 · abilityEnd:2223 · kirifudash:2226 · attackEnd:2242 · linkRelease:2285 · hyperize:2303 · blockStep:2324 · attackResolve:2355 · directAttack:2384 · battle:2390 · battleWon:2590 · beforeBreak:2594 · breakShields:2602 · shieldTrigger:2951 · orderShieldTriggers:2954

### execLeave
stay:3511 · foeTopParity:3514 · effects:3532 · flipSource:3535 · foeBreaksShield:3541 · releaseCellToHyper:3545 · tapSource:3558 · tapSelf:3561 · millCheck:3564 · shedUnder:3576 · underToDeckBottom:3591 · gearBack:3601 · awakenSelf:3611 · unflip:3614 · shedTop:3628 · seal:3642 · escape:3651 · selfToMana:3661 · destroySelf:3664 · shieldToGrave:3667 · forbiddenCores:3682 · detachGear:3692 · faceUpShieldDown:3697 · faceUpShieldToGrave:3708 · avertCost:3726 · payCards:3759 · destroyOther:3798

### execEffect
draw:3954 · addManaFromDeck:3987 · addShieldFromDeck:3989 · choose:3997 · nextSummonDiscount:4002 · sealSelf:4013 · sealToDeckBottom:4016 · useTopIfNamed:4023 · enterOnCards:4038 · grSideways:4053 · grTopToMana:4060 · drawPerManaCivThenBottom:4067 · drawExtra:4075 · peekTopPlay:4078 · manaThenReveal:4090 · gStrikeUsed:4107 · kingCombine:4110 · gachinkoPlay:4122 · twinSpellsThenEnter:4144 · swapElementMana:4166 · markUsed:4193 · deckTopTo:4198 · revealUntilSameCost:4271 · discardRandom:4293 · discardSwap:4332 · faceDownShieldCards:4358 · topTwoAsShield:4368 · fightEach:4383 · payTopCard:4394 · paidSummon:4425 · searchEvolveOntoSource:4480 · revealTopMulticolor:4500 · kingSpellDone:4507 · destroyDuplicates:4511 · seal:4529 · repeatSummonTriggers:4533 · parityLock:4540 · stackTwo:4550 · linkGods:4572 · lockSpellCost:4596 · gachinkoRepeat:4606 · revealDistinctTypes:4638 · markUsed:4659 · lockSpellCiv:4662 · graveAuraByDestroyedCost:4679 · grTopToBottom:4696 · untapFormerUnder:4708 · underRandomToGrave:4712 · discardUnder:4726 · optional:4792 · opponentMay:4802 · sBack:4806 · ifChosen:4817 · repeat:4822 · chooseDest:4853 · revealTopAll:4873 · revealUntil:4900 · revealPairByDiscard:4963 · returnThisSpell:4973 · soulRelease:4976 · winIfLastUnder:4994 · extraTurnPerTop:5002 · moveUnderMany:5009 · revealTopLure:5045 · markCreature:5073 · swapShieldDeckTop:5077 · splitPiles:5104 · raceTopThree:5128 · tuckUnder:5158 · flipAll:5175 · flipChosenPsychic:5186 · lockCostOfChosen:5201 · hyperPerChosenCost:5212 · equipChosenWeapon:5217 · attachGear:5242 · buzzRenda:5272 · upToTimes:5312 · magibomber:5322 · attachSelfToAttacker:5356 · lookAttachAura:5361 · grPerOtherAura:5397 · moveAura:5406 · grPerExcess:5412 · recastSelf:5417 · kirikoSpells:5430 · jojoMax:5470 · magiFight:5478 · auraFromGrave:5484 · blockedFoeDown:5490 · revealUntilDestroySmaller:5495 · tapManaQuake:5506 · revealFoePickBury:5530 · budgetPutFromManaGrave:5545 · revealAllRacePutOne:5569 · holdInHyperspatial:5594 · returnHeld:5599 · equipFromHyper:5607 · chooseRace:5633 · revealSpellsUnderSelf:5651 · castSpellUnderSelf:5663 · sabakiZ:5681 · tamaseedsBecomeCreatures:5687 · zeronLink:5690 · zeronBirth:5699 · zeroFoePower:5713 · civBury:5716 · buryOrdered:5741 · voidChoice:5756 · voidPut:5792 · crossSelf:5805 · mustAttackDestroy:5807 · underShield:5814 · crossToEvent:5832 · recross:5836 · yobinionFor:5851 · evolveOntoSelf:5862 · launcherE:5889 · lockAllBut:5914 · manual:5932 · extraTurn:5944 · foeTopCost:5951 · addRaceTurn:5960 · ifTopAll:5971 · flipAnyOwn:5977 · chosenOnTop:5988 · skipRestOfTurn:5993 · ownerTopOrBottom:6002 · chooseName:6015 · useOnce:6035 · zoneGate:6040 · dSwitchFlip:6042 · janken:6048 · evolvePerOwn:6071 · drawByIllustrator:6088 · putPerOwnCost:6102 · winGame:6111 · breakShields:6115 · selfAction:6118 · turnStatic:6182 · playFree:6210 · cancelAttack:6227 · flipSelf:6237 · destroyTopCard:6261 · skipBattle:6279 · swapHandMana:6282 · redrawHand:6294 · splitFate:6304 · castSelfTwin:6335 · castOwnTwin:6340 · atNextTurnStart:6359 · atTurnEnd:6360 · useAbilityOf:6364 · godLink:6409 · godUnlink:6424 · swapGraveMana:6442 · shieldForce:6451 · dynamo:6467 · shieldPlus:6478 · handPlay:6520 · revealTopUse:6556 · ninjaChange:6646 · payMana:6666 · nextUseDiscount:6678 · reorderGr:6681 · peekTopVivid:6694 · auraFromMana:6712 · gatherAuras:6726 · moveAuraToOtherGr:6727 · destroyHostAfterBlock:6747 · revealDistinctRaces:6756 · chooseUntap:6776 · countOlUse:6789 · grSummon:6797 · afterAttack:6808 · unlockHyper:6816 · drawWhenDestroyed:6821 · protectBelowChosen:6825 · ownerChoose:6832 · deckSpellDuel:6844 · stealSpells:6873 · noUntapWhileSource:6895 · pickEachCivFromGrave:6900 · revealMatching:6920 · doubleNextEnterTrigger:6943 · borrowAbilities:6946 · bottomThenEvolveSelf:6954 · skipNextUntap:6964 · shuffleElement:6971 · chooseNumber:6984 · numberFromChosen:6994 · lookAtHand:6999 · tapOrUntap:7004 · millFoeUntilCreature:7022 · civPick:7044 · echoFoeHand:7079 · popcorn:7109 · duelistLink:7134 · foeManaZero:7162 · breakAllButChosen:7165 · markLeaveIfAttacked:7171 · bottomAndRevive:7174 · revealPerHit:7191 · holdTappedBySource:7198 · unblockedDynamoBreak:7201 · revealSpellToCast:7205 · foePicksMyHand:7222 · deckSameNameForChosen:7234 · colorlessExtraBreak:7239 · revealPick:7246 · handUnderCreature:7276 · formerAurasToHand:7290 · grPickSummon:7293 · formerUnderToHand:7312 · foeBuryFaceUp:7315 · putDragheartCreature:7334 · announce:7350 · loseGame:7353 · putSelfFromHand:7356 · fight:7359 · fightPair:7368 · gachinko:7405 · flipShieldFace:7433 · uncrossAll:7439 · millDestroyCheaper:7443 · crossFormerGears:7452 · askDiscardShield:7459 · swapBlocker:7468 · gearAndHost:7476 · forceBlock:7486 · conditional:7495 · chooseOne:7500 · lookAtTop:7534 · pickAttackTarget:7537 · redirectAttack:7553 · putSelfOnto:7568 · becomeChosen:7581 · lockAttackUpToChosenCost:7590 · enterFromGrave:7597 · castManaTwins:7600 · mekuraidDone:7636 · powerMod:7642 · grantKeyword:7665 · move:7691 · foeTappedToPile:7697 · millUntil:7703 · ownerSacrifice:7713 · bounce:7718 · toHand:7719 · shieldToHand:7720 · graveyardToHand:7721 · toMana:7722 · toGraveyard:7723 · toShield:7724 · toDeckBottom:7725 · toDeckTop:7726 · putIntoBattle:7727 · destroy:7729 · ignoreStayThisTurn:7739 · tap:7742 · untap:7748 · turnFaceDown:7755 · putSelfIntoBattle:7760 · warpSummon:7767 · shuffleDeck:7779 · graveToDeckBottom:7786 · keepOneEachToDeck:7809 · graveyardToDeck:7860 · refreshHandShields:7891 · selfUnder:7922 · underOrShieldPile:7935 · revealTopUseOr:7983 · peekTopUse:8000 · revealTopCard:8035 · playRevealed:8092 · soulRaid:8116 · removeOwnSeals:8118 · equipEvolveLink:8120 · awakenLink:8123 · shieldGamble:8126 · playFromHandFree:8146

### execMove
abyss:8319 · battle:8328 · under:8348 · deckTop:8351 · deckBottom:8363 · shieldTop:8365

### emit
CARD_DRAWN:9323 · CREATURE_SUMMONED:9329 · CREATURE_DESTROYED:9423 · CARD_MOVED:9472 · CREATURE_LEFT:9511 · ATTACK_DECLARED:9523 · CREATURE_TAPPED:9554 · SHIELD_LEFT:9569 · UNDER_LEFT:9584 · CARD_TARGETED:9591 · BLOCKED:9598 · BATTLE_WON:9612 · TURN_STARTED:9628 · TURN_ENDED:9631 · BROKE_SHIELDS:9634 · SHIELD_BROKEN:9642 · SHIELD_ADDED:9647 · CARD_DISCARDED:9654 · CARD_PLAYED:9681 · SPELL_CAST:9691

