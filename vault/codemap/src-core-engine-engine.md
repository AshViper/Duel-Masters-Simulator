---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10669行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L121 **export** interface `ApplyResult`
- L126 **export** fn `applyAction`
- L130 fn `applyOne`
- L145 **export** class `IllegalAction`
- L147 interface `Response`
- L220 **export** fn `describeTrigger`
- L230 **export** interface `PendingEffectItem`
- L242 **export** fn `pendingEffectList`
- L268 fn `civAssignable`
- L285 fn `bindSubjectFilters`
- L319 fn `bindCondition`
- L326 fn `bindEvent`
- L362 fn `bindChosen`
- L371 **export** class `Ctx`
- L10664 **export** fn `cancelableSource`

## メソッド

- L384 `handle`
- L509 `manualMoveByRule`
- L549 `manual`
- L557 `nextPhase`
- L564 `enterPhase`
- L570 `runPhase`
- L719 `turnSwitch`
- L777 `chargeMana`
- L790 `auraAttached`
- L800 `playCard`
- L915 `picksOwnShields`
- L921 `playAlt`
- L941 `payAlt`
- L1031 `battleBonus`
- L1050 `attack`
- L1088 `respond`
- L1111 `run`
- L1147 `insertFront`
- L1151 `flushTriggers`
- L1172 `faceDownUntapped`
- L1176 `offerHandTriggers`
- L1233 `pickManaToUntap`
- L1249 `gateCandidates`
- L1256 `gateReady`
- L1266 `fireZoneGates`
- L1282 `execZoneGate`
- L1325 `addTrigger`
- L1330 `execPickTrigger`
- L1356 `takeResponse`
- L1363 `holdDiscard`
- L1376 `noteUse`
- L1381 `effectTasks`
- L1386 `exec`
- L3043 `hasShieldTrigger`
- L3049 `execShieldTrigger`
- L3109 `spellTriggerGranted`
- L3116 `chosenCount`
- L3123 `conditionalTrigger`
- L3132 `execAttackSwap`
- L3216 `carryAttackCount`
- L3225 `stackFromBattle`
- L3256 `execCommandUnseal`
- L3313 `finalField`
- L3319 `sealsLocked`
- L3328 `sealCard`
- L3347 `afterSealRemoved`
- L3375 `crossGear`
- L3382 `godLinkHeads`
- L3399 `linkGod`
- L3410 `checkForcedAttack`
- L3416 `gearFromUnder`
- L3433 `godHead`
- L3437 `execLeave`
- L3957 `payCandidates`
- L4017 `discardingPlayer`
- L4023 `execEffect`
- L8378 `useFree`
- L8425 `playFree`
- L8461 `becomeTopCreature`
- L8480 `execMove`
- L8622 `popTop`
- L8645 `faceUpShields`
- L8651 `removeFromShield`
- L8669 `placeOnShield`
- L8692 `putUnder`
- L8720 `deckLookReplaced`
- L8727 `underPlaced`
- L8733 `fireHyperspatialTriggers`
- L8748 `setTapped`
- L8757 `moveTo`
- L8767 `putEvolutionFree`
- L8814 `evolveTask`
- L8818 `putIntoBattle`
- L8840 `lookAtTop`
- L9008 `awakenLink`
- L9052 `equipEvolveLink`
- L9087 `unlink`
- L9109 `removeOwnSeals`
- L9144 `soulRaid`
- L9177 `stacked`
- L9185 `withTargets`
- L9382 `abilityTasks`
- L9398 `fireElementEntered`
- L9408 `doublesLeave`
- L9415 `turnTriggers`
- L9425 `superTriggerLocked`
- L9429 `triggerFrom`
- L9499 `addSimultaneousSubject`
- L9511 `untapCreature`
- L9527 `graveWatchers`
- L9531 `awake`
- L9536 `triggerOthers`
- L9544 `whoMatches`
- L9549 `emit`
- L9940 `random`
- L9946 `shuffle`
- L9961 `topOfDeck`
- L9966 `draw`
- L10028 `deckToGrave`
- L10038 `shieldStays`
- L10042 `moveCard`
- L10355 `deckLockedBy`
- L10360 `checkStateBased`
- L10425 `gameOver`
- L10451 `sendUnderToDeckBottom`
- L10466 `avertLossFromHand`
- L10489 `avertLossDestroySelf`
- L10544 `avertLossDestroyOwn`
- L10590 `avertLossUnder`
- L10606 `avertLoss`
- L10650 `name`
- L10658 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:388 · CROSS:390 · HYPERIZE:403 · CANCEL_EFFECT:412 · CONCEDE:422 · MANUAL_MOVE:425 · MANUAL_TAP:436 · MANUAL_DRAW:441 · MANUAL_SHUFFLE:446 · MANUAL_POWER:451 · MANUAL_LOG:456 · NEXT_PHASE:466 · END_TURN:469 · CHARGE_MANA:472 · PLAY_CARD:474 · ATTACK:477 · TAP_ABILITY:479

### runPhase
start:577 · draw:664 · end:674

### exec
phase:1389 · elseMana:1393 · costPick:1403 · turnSwitch:1425 · effect:1429 · denyTriggers:1466 · confirmOptional:1486 · castSpell:1506 · spellToGrave:1624 · enterBattle:1816 · leave:2192 · commandUnseal:2200 · attackSwap:2203 · attackSwapOrder:2206 · pickTrigger:2219 · stepTrigger:2222 · abilityEnd:2247 · kirifudash:2250 · attackEnd:2266 · linkRelease:2309 · hyperize:2327 · blockStep:2348 · attackResolve:2379 · directAttack:2408 · battle:2414 · battleWon:2639 · beforeBreak:2643 · breakShields:2655 · shieldTrigger:3020 · orderShieldTriggers:3023

### execLeave
stay:3581 · foeTopParity:3584 · discardSelf:3602 · effects:3605 · flipSource:3608 · foeBreaksShield:3614 · releaseCellToHyper:3618 · tapSource:3631 · tapSelf:3634 · underSource:3637 · millCheck:3640 · shedUnder:3652 · underToDeckBottom:3667 · gearBack:3677 · awakenSelf:3687 · unflip:3690 · shedTop:3704 · seal:3718 · escape:3727 · selfToMana:3737 · destroySelf:3740 · shieldToGrave:3743 · forbiddenCores:3758 · detachGear:3768 · faceUpShieldDown:3773 · faceUpShieldToGrave:3784 · avertCost:3802 · payCards:3835 · destroyOther:3874

### execEffect
draw:4033 · addManaFromDeck:4066 · addShieldFromDeck:4068 · choose:4076 · nextSummonDiscount:4081 · sealSelf:4092 · sealToDeckBottom:4095 · useTopIfNamed:4102 · eachChosen:4117 · openPack:4124 · swapShieldsDeck:4155 · castleToHand:4172 · enterOnCards:4187 · grSideways:4202 · grTopToMana:4209 · drawPerManaCivThenBottom:4216 · drawExtra:4224 · peekTopPlay:4227 · manaThenReveal:4239 · gStrikeUsed:4256 · kingCombine:4259 · gachinkoPlay:4271 · twinSpellsThenEnter:4293 · swapElementMana:4315 · markUsed:4342 · deckTopTo:4347 · revealUntilSameCost:4420 · discardRandom:4442 · discardSwap:4481 · faceDownShieldCards:4507 · topTwoAsShield:4517 · fightEach:4532 · payTopCard:4543 · paidSummon:4574 · searchEvolveOntoSource:4629 · revealTopMulticolor:4649 · kingSpellDone:4656 · destroyDuplicates:4660 · seal:4678 · repeatSummonTriggers:4682 · parityLock:4689 · stackTwo:4699 · linkGods:4721 · lockSpellCost:4745 · gachinkoRepeat:4755 · revealDistinctTypes:4787 · markUsed:4808 · lockSpellCiv:4811 · graveAuraByDestroyedCost:4828 · grTopToBottom:4845 · untapFormerUnder:4857 · underRandomToGrave:4861 · discardUnder:4875 · optional:4941 · opponentMay:4951 · sBack:4955 · ifChosen:4966 · repeat:4971 · chooseDest:5006 · revealTopAll:5026 · revealUntil:5053 · revealPairByDiscard:5116 · returnThisSpell:5126 · soulRelease:5129 · winIfLastUnder:5147 · extraTurnPerTop:5155 · moveUnderMany:5162 · revealTopLure:5198 · markCreature:5226 · swapShieldDeckTop:5230 · splitPiles:5257 · raceTopThree:5281 · tuckUnder:5311 · flipAll:5328 · flipChosenPsychic:5339 · lockCostOfChosen:5354 · hyperPerChosenCost:5365 · equipChosenWeapon:5370 · attachGear:5395 · buzzRenda:5425 · upToTimes:5465 · magibomber:5475 · attachSelfToAttacker:5509 · lookAttachAura:5514 · grPerOtherAura:5550 · moveAura:5559 · grPerExcess:5566 · recastSelf:5571 · kirikoSpells:5584 · jojoMax:5624 · magiFight:5632 · auraFromGrave:5638 · blockedFoeDown:5644 · revealUntilDestroySmaller:5649 · tapManaQuake:5660 · revealFoePickBury:5684 · budgetPutFromManaGrave:5699 · revealAllRacePutOne:5723 · holdInHyperspatial:5748 · returnHeld:5753 · equipFromHyper:5761 · chooseRace:5787 · revealSpellsUnderSelf:5809 · castSpellUnderSelf:5821 · sabakiZ:5839 · tamaseedsBecomeCreatures:5845 · zeronLink:5848 · zeronBirth:5857 · zeroFoePower:5871 · civBury:5874 · buryOrdered:5899 · voidChoice:5914 · voidPut:5950 · crossSelf:5963 · mustAttackDestroy:5965 · underShield:5972 · crossToEvent:5990 · recross:5994 · yobinionFor:6009 · evolveOntoSelf:6020 · launcherE:6047 · thrillingThree:6078 · lockAllBut:6086 · manual:6104 · extraTurn:6116 · foeTopCost:6123 · addRaceTurn:6132 · ifTopAll:6143 · flipAnyOwn:6150 · chosenOnTop:6161 · skipRestOfTurn:6166 · ownerTopOrBottom:6175 · chooseName:6188 · useOnce:6208 · zoneGate:6213 · dSwitchFlip:6215 · janken:6221 · evolvePerOwn:6260 · drawByIllustrator:6277 · putPerOwnCost:6291 · winGame:6300 · breakShields:6304 · selfAction:6307 · turnStatic:6371 · playFree:6400 · cancelAttack:6417 · flipSelf:6427 · destroyTopCard:6451 · skipBattle:6469 · swapHandMana:6472 · redrawHand:6484 · splitFate:6494 · castSelfTwin:6525 · castOwnTwin:6530 · atNextTurnStart:6549 · atTurnEnd:6550 · useAbilityOf:6554 · godLink:6599 · godUnlink:6614 · swapGraveMana:6632 · shieldForce:6641 · dynamo:6657 · shieldPlus:6668 · handPlay:6710 · revealTopUse:6746 · ninjaChange:6836 · payMana:6856 · nextUseDiscount:6868 · reorderGr:6871 · peekTopVivid:6884 · auraFromMana:6902 · gatherAuras:6916 · moveAuraToOtherGr:6917 · destroyHostAfterBlock:6937 · revealDistinctRaces:6946 · chooseUntap:6966 · countOlUse:6979 · grSummon:6987 · afterAttack:6998 · unlockHyper:7006 · drawWhenDestroyed:7011 · protectBelowChosen:7015 · ownerChoose:7022 · deckSpellDuel:7034 · stealSpells:7063 · noUntapWhileSource:7085 · pickEachCivFromGrave:7090 · revealMatching:7110 · doubleNextEnterTrigger:7133 · borrowAbilities:7136 · bottomThenEvolveSelf:7144 · skipNextUntap:7154 · shuffleElement:7161 · chooseNumber:7174 · numberFromChosen:7184 · lookAtHand:7189 · tapOrUntap:7194 · millFoeUntilCreature:7212 · civPick:7234 · echoFoeHand:7269 · popcorn:7299 · duelistLink:7324 · foeManaZero:7352 · breakAllButChosen:7355 · markLeaveIfAttacked:7361 · openToAttack:7364 · lockPair:7367 · bottomAndRevive:7374 · revealPerHit:7391 · holdTappedBySource:7398 · unblockedDynamoBreak:7401 · revealSpellToCast:7405 · foePicksMyHand:7422 · deckSameNameForChosen:7434 · colorlessExtraBreak:7439 · revealPick:7446 · handUnderCreature:7476 · formerAurasToHand:7490 · grPickSummon:7493 · formerUnderToHand:7512 · foeBuryFaceUp:7516 · putDragheartCreature:7535 · announce:7551 · loseGame:7554 · putSelfFromHand:7557 · fight:7560 · fightPair:7569 · gachinko:7606 · flipShieldFace:7634 · destroyAttackTarget:7640 · uncrossAll:7645 · millDestroyCheaper:7649 · crossFormerGears:7658 · askDiscardShield:7665 · swapBlocker:7674 · gearAndHost:7682 · forceBlock:7692 · conditional:7701 · chooseOne:7706 · lookAtTop:7740 · pickAttackTarget:7743 · redirectAttack:7759 · putSelfOnto:7774 · becomeChosen:7787 · lockAttackUpToChosenCost:7796 · enterFromGrave:7803 · castManaTwins:7806 · mekuraidDone:7842 · powerMod:7848 · grantKeyword:7871 · move:7897 · foeTappedToPile:7903 · millUntil:7909 · ownerSacrifice:7919 · bounce:7924 · toHand:7925 · shieldToHand:7926 · graveyardToHand:7927 · toMana:7928 · toGraveyard:7929 · toShield:7930 · toDeckBottom:7931 · toDeckTop:7932 · putIntoBattle:7933 · destroy:7935 · ignoreStayThisTurn:7945 · tap:7948 · untap:7954 · turnFaceDown:7961 · putSelfIntoBattle:7966 · warpSummon:7973 · shuffleDeck:7985 · graveToDeckBottom:7992 · keepOneEachToDeck:8015 · graveyardToDeck:8066 · refreshHandShields:8097 · selfUnder:8128 · underOrShieldPile:8141 · revealTopUseOr:8189 · peekTopUse:8206 · revealTopCard:8241 · playRevealed:8298 · soulRaid:8322 · removeOwnSeals:8324 · equipEvolveLink:8326 · awakenLink:8329 · shieldGamble:8332 · playFromHandFree:8352

### execMove
abyss:8525 · battle:8534 · under:8554 · deckTop:8557 · deckBottom:8569 · shieldTop:8571

### emit
CARD_DRAWN:9555 · CREATURE_SUMMONED:9561 · CREATURE_DESTROYED:9655 · CARD_MOVED:9704 · CREATURE_LEFT:9743 · ATTACK_DECLARED:9755 · CREATURE_TAPPED:9786 · SHIELD_LEFT:9801 · UNDER_LEFT:9816 · CARD_TARGETED:9823 · BLOCKED:9830 · BATTLE_WON:9844 · TURN_STARTED:9860 · TURN_ENDED:9863 · BROKE_SHIELDS:9866 · SHIELD_BROKEN:9874 · SHIELD_ADDED:9879 · CARD_DISCARDED:9886 · CARD_PLAYED:9913 · SPELL_CAST:9923

