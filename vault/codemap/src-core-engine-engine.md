---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10580行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L121 **export** interface `ApplyResult`
- L126 **export** fn `applyAction`
- L130 fn `applyOne`
- L145 **export** class `IllegalAction`
- L147 interface `Response`
- L219 **export** fn `describeTrigger`
- L229 **export** interface `PendingEffectItem`
- L241 **export** fn `pendingEffectList`
- L267 fn `civAssignable`
- L284 fn `bindSubjectFilters`
- L318 fn `bindCondition`
- L325 fn `bindEvent`
- L361 fn `bindChosen`
- L370 **export** class `Ctx`
- L10575 **export** fn `cancelableSource`

## メソッド

- L383 `handle`
- L508 `manualMoveByRule`
- L548 `manual`
- L556 `nextPhase`
- L563 `enterPhase`
- L569 `runPhase`
- L718 `turnSwitch`
- L776 `chargeMana`
- L789 `auraAttached`
- L799 `playCard`
- L913 `picksOwnShields`
- L919 `playAlt`
- L939 `payAlt`
- L1029 `battleBonus`
- L1048 `attack`
- L1086 `respond`
- L1109 `run`
- L1145 `insertFront`
- L1149 `flushTriggers`
- L1170 `faceDownUntapped`
- L1174 `offerHandTriggers`
- L1231 `pickManaToUntap`
- L1247 `gateCandidates`
- L1254 `gateReady`
- L1264 `fireZoneGates`
- L1280 `execZoneGate`
- L1323 `addTrigger`
- L1328 `execPickTrigger`
- L1354 `takeResponse`
- L1361 `holdDiscard`
- L1374 `noteUse`
- L1379 `effectTasks`
- L1384 `exec`
- L2998 `hasShieldTrigger`
- L3004 `execShieldTrigger`
- L3064 `spellTriggerGranted`
- L3071 `chosenCount`
- L3078 `conditionalTrigger`
- L3087 `execAttackSwap`
- L3171 `carryAttackCount`
- L3180 `stackFromBattle`
- L3211 `execCommandUnseal`
- L3268 `finalField`
- L3274 `sealsLocked`
- L3283 `sealCard`
- L3302 `afterSealRemoved`
- L3330 `crossGear`
- L3337 `godLinkHeads`
- L3354 `linkGod`
- L3365 `checkForcedAttack`
- L3371 `gearFromUnder`
- L3388 `godHead`
- L3392 `execLeave`
- L3905 `payCandidates`
- L3963 `discardingPlayer`
- L3969 `execEffect`
- L8300 `useFree`
- L8347 `playFree`
- L8383 `becomeTopCreature`
- L8402 `execMove`
- L8544 `popTop`
- L8567 `faceUpShields`
- L8573 `removeFromShield`
- L8591 `placeOnShield`
- L8614 `putUnder`
- L8642 `deckLookReplaced`
- L8649 `underPlaced`
- L8655 `fireHyperspatialTriggers`
- L8670 `setTapped`
- L8679 `moveTo`
- L8689 `putEvolutionFree`
- L8736 `evolveTask`
- L8740 `putIntoBattle`
- L8762 `lookAtTop`
- L8930 `awakenLink`
- L8974 `equipEvolveLink`
- L9009 `unlink`
- L9031 `removeOwnSeals`
- L9066 `soulRaid`
- L9099 `stacked`
- L9107 `withTargets`
- L9299 `abilityTasks`
- L9315 `fireElementEntered`
- L9325 `doublesLeave`
- L9332 `turnTriggers`
- L9342 `superTriggerLocked`
- L9346 `triggerFrom`
- L9416 `addSimultaneousSubject`
- L9428 `untapCreature`
- L9444 `graveWatchers`
- L9448 `awake`
- L9453 `triggerOthers`
- L9461 `whoMatches`
- L9466 `emit`
- L9857 `random`
- L9863 `shuffle`
- L9878 `topOfDeck`
- L9883 `draw`
- L9945 `deckToGrave`
- L9955 `shieldStays`
- L9959 `moveCard`
- L10266 `deckLockedBy`
- L10271 `checkStateBased`
- L10336 `gameOver`
- L10362 `sendUnderToDeckBottom`
- L10377 `avertLossFromHand`
- L10400 `avertLossDestroySelf`
- L10455 `avertLossDestroyOwn`
- L10501 `avertLossUnder`
- L10517 `avertLoss`
- L10561 `name`
- L10569 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:387 · CROSS:389 · HYPERIZE:402 · CANCEL_EFFECT:411 · CONCEDE:421 · MANUAL_MOVE:424 · MANUAL_TAP:435 · MANUAL_DRAW:440 · MANUAL_SHUFFLE:445 · MANUAL_POWER:450 · MANUAL_LOG:455 · NEXT_PHASE:465 · END_TURN:468 · CHARGE_MANA:471 · PLAY_CARD:473 · ATTACK:476 · TAP_ABILITY:478

### runPhase
start:576 · draw:663 · end:673

### exec
phase:1387 · elseMana:1391 · costPick:1401 · turnSwitch:1423 · effect:1427 · denyTriggers:1464 · confirmOptional:1484 · castSpell:1504 · spellToGrave:1622 · enterBattle:1814 · leave:2190 · commandUnseal:2193 · attackSwap:2196 · attackSwapOrder:2199 · pickTrigger:2212 · stepTrigger:2215 · abilityEnd:2240 · kirifudash:2243 · attackEnd:2259 · linkRelease:2302 · hyperize:2320 · blockStep:2341 · attackResolve:2372 · directAttack:2401 · battle:2407 · battleWon:2614 · beforeBreak:2618 · breakShields:2626 · shieldTrigger:2975 · orderShieldTriggers:2978

### execLeave
stay:3536 · foeTopParity:3539 · effects:3557 · flipSource:3560 · foeBreaksShield:3566 · releaseCellToHyper:3570 · tapSource:3583 · tapSelf:3586 · millCheck:3589 · shedUnder:3601 · underToDeckBottom:3616 · gearBack:3626 · awakenSelf:3636 · unflip:3639 · shedTop:3653 · seal:3667 · escape:3676 · selfToMana:3686 · destroySelf:3689 · shieldToGrave:3692 · forbiddenCores:3707 · detachGear:3717 · faceUpShieldDown:3722 · faceUpShieldToGrave:3733 · avertCost:3751 · payCards:3784 · destroyOther:3823

### execEffect
draw:3979 · addManaFromDeck:4012 · addShieldFromDeck:4014 · choose:4022 · nextSummonDiscount:4027 · sealSelf:4038 · sealToDeckBottom:4041 · useTopIfNamed:4048 · eachChosen:4063 · openPack:4070 · swapShieldsDeck:4101 · castleToHand:4118 · enterOnCards:4133 · grSideways:4148 · grTopToMana:4155 · drawPerManaCivThenBottom:4162 · drawExtra:4170 · peekTopPlay:4173 · manaThenReveal:4185 · gStrikeUsed:4202 · kingCombine:4205 · gachinkoPlay:4217 · twinSpellsThenEnter:4239 · swapElementMana:4261 · markUsed:4288 · deckTopTo:4293 · revealUntilSameCost:4366 · discardRandom:4388 · discardSwap:4427 · faceDownShieldCards:4453 · topTwoAsShield:4463 · fightEach:4478 · payTopCard:4489 · paidSummon:4520 · searchEvolveOntoSource:4575 · revealTopMulticolor:4595 · kingSpellDone:4602 · destroyDuplicates:4606 · seal:4624 · repeatSummonTriggers:4628 · parityLock:4635 · stackTwo:4645 · linkGods:4667 · lockSpellCost:4691 · gachinkoRepeat:4701 · revealDistinctTypes:4733 · markUsed:4754 · lockSpellCiv:4757 · graveAuraByDestroyedCost:4774 · grTopToBottom:4791 · untapFormerUnder:4803 · underRandomToGrave:4807 · discardUnder:4821 · optional:4887 · opponentMay:4897 · sBack:4901 · ifChosen:4912 · repeat:4917 · chooseDest:4950 · revealTopAll:4970 · revealUntil:4997 · revealPairByDiscard:5060 · returnThisSpell:5070 · soulRelease:5073 · winIfLastUnder:5091 · extraTurnPerTop:5099 · moveUnderMany:5106 · revealTopLure:5142 · markCreature:5170 · swapShieldDeckTop:5174 · splitPiles:5201 · raceTopThree:5225 · tuckUnder:5255 · flipAll:5272 · flipChosenPsychic:5283 · lockCostOfChosen:5298 · hyperPerChosenCost:5309 · equipChosenWeapon:5314 · attachGear:5339 · buzzRenda:5369 · upToTimes:5409 · magibomber:5419 · attachSelfToAttacker:5453 · lookAttachAura:5458 · grPerOtherAura:5494 · moveAura:5503 · grPerExcess:5510 · recastSelf:5515 · kirikoSpells:5528 · jojoMax:5568 · magiFight:5576 · auraFromGrave:5582 · blockedFoeDown:5588 · revealUntilDestroySmaller:5593 · tapManaQuake:5604 · revealFoePickBury:5628 · budgetPutFromManaGrave:5643 · revealAllRacePutOne:5667 · holdInHyperspatial:5692 · returnHeld:5697 · equipFromHyper:5705 · chooseRace:5731 · revealSpellsUnderSelf:5749 · castSpellUnderSelf:5761 · sabakiZ:5779 · tamaseedsBecomeCreatures:5785 · zeronLink:5788 · zeronBirth:5797 · zeroFoePower:5811 · civBury:5814 · buryOrdered:5839 · voidChoice:5854 · voidPut:5890 · crossSelf:5903 · mustAttackDestroy:5905 · underShield:5912 · crossToEvent:5930 · recross:5934 · yobinionFor:5949 · evolveOntoSelf:5960 · launcherE:5987 · lockAllBut:6018 · manual:6036 · extraTurn:6048 · foeTopCost:6055 · addRaceTurn:6064 · ifTopAll:6075 · flipAnyOwn:6082 · chosenOnTop:6093 · skipRestOfTurn:6098 · ownerTopOrBottom:6107 · chooseName:6120 · useOnce:6140 · zoneGate:6145 · dSwitchFlip:6147 · janken:6153 · evolvePerOwn:6192 · drawByIllustrator:6209 · putPerOwnCost:6223 · winGame:6232 · breakShields:6236 · selfAction:6239 · turnStatic:6303 · playFree:6332 · cancelAttack:6349 · flipSelf:6359 · destroyTopCard:6383 · skipBattle:6401 · swapHandMana:6404 · redrawHand:6416 · splitFate:6426 · castSelfTwin:6457 · castOwnTwin:6462 · atNextTurnStart:6481 · atTurnEnd:6482 · useAbilityOf:6486 · godLink:6531 · godUnlink:6546 · swapGraveMana:6564 · shieldForce:6573 · dynamo:6589 · shieldPlus:6600 · handPlay:6642 · revealTopUse:6678 · ninjaChange:6768 · payMana:6788 · nextUseDiscount:6800 · reorderGr:6803 · peekTopVivid:6816 · auraFromMana:6834 · gatherAuras:6848 · moveAuraToOtherGr:6849 · destroyHostAfterBlock:6869 · revealDistinctRaces:6878 · chooseUntap:6898 · countOlUse:6911 · grSummon:6919 · afterAttack:6930 · unlockHyper:6938 · drawWhenDestroyed:6943 · protectBelowChosen:6947 · ownerChoose:6954 · deckSpellDuel:6966 · stealSpells:6995 · noUntapWhileSource:7017 · pickEachCivFromGrave:7022 · revealMatching:7042 · doubleNextEnterTrigger:7065 · borrowAbilities:7068 · bottomThenEvolveSelf:7076 · skipNextUntap:7086 · shuffleElement:7093 · chooseNumber:7106 · numberFromChosen:7116 · lookAtHand:7121 · tapOrUntap:7126 · millFoeUntilCreature:7144 · civPick:7166 · echoFoeHand:7201 · popcorn:7231 · duelistLink:7256 · foeManaZero:7284 · breakAllButChosen:7287 · markLeaveIfAttacked:7293 · bottomAndRevive:7296 · revealPerHit:7313 · holdTappedBySource:7320 · unblockedDynamoBreak:7323 · revealSpellToCast:7327 · foePicksMyHand:7344 · deckSameNameForChosen:7356 · colorlessExtraBreak:7361 · revealPick:7368 · handUnderCreature:7398 · formerAurasToHand:7412 · grPickSummon:7415 · formerUnderToHand:7434 · foeBuryFaceUp:7438 · putDragheartCreature:7457 · announce:7473 · loseGame:7476 · putSelfFromHand:7479 · fight:7482 · fightPair:7491 · gachinko:7528 · flipShieldFace:7556 · destroyAttackTarget:7562 · uncrossAll:7567 · millDestroyCheaper:7571 · crossFormerGears:7580 · askDiscardShield:7587 · swapBlocker:7596 · gearAndHost:7604 · forceBlock:7614 · conditional:7623 · chooseOne:7628 · lookAtTop:7662 · pickAttackTarget:7665 · redirectAttack:7681 · putSelfOnto:7696 · becomeChosen:7709 · lockAttackUpToChosenCost:7718 · enterFromGrave:7725 · castManaTwins:7728 · mekuraidDone:7764 · powerMod:7770 · grantKeyword:7793 · move:7819 · foeTappedToPile:7825 · millUntil:7831 · ownerSacrifice:7841 · bounce:7846 · toHand:7847 · shieldToHand:7848 · graveyardToHand:7849 · toMana:7850 · toGraveyard:7851 · toShield:7852 · toDeckBottom:7853 · toDeckTop:7854 · putIntoBattle:7855 · destroy:7857 · ignoreStayThisTurn:7867 · tap:7870 · untap:7876 · turnFaceDown:7883 · putSelfIntoBattle:7888 · warpSummon:7895 · shuffleDeck:7907 · graveToDeckBottom:7914 · keepOneEachToDeck:7937 · graveyardToDeck:7988 · refreshHandShields:8019 · selfUnder:8050 · underOrShieldPile:8063 · revealTopUseOr:8111 · peekTopUse:8128 · revealTopCard:8163 · playRevealed:8220 · soulRaid:8244 · removeOwnSeals:8246 · equipEvolveLink:8248 · awakenLink:8251 · shieldGamble:8254 · playFromHandFree:8274

### execMove
abyss:8447 · battle:8456 · under:8476 · deckTop:8479 · deckBottom:8491 · shieldTop:8493

### emit
CARD_DRAWN:9472 · CREATURE_SUMMONED:9478 · CREATURE_DESTROYED:9572 · CARD_MOVED:9621 · CREATURE_LEFT:9660 · ATTACK_DECLARED:9672 · CREATURE_TAPPED:9703 · SHIELD_LEFT:9718 · UNDER_LEFT:9733 · CARD_TARGETED:9740 · BLOCKED:9747 · BATTLE_WON:9761 · TURN_STARTED:9777 · TURN_ENDED:9780 · BROKE_SHIELDS:9783 · SHIELD_BROKEN:9791 · SHIELD_ADDED:9796 · CARD_DISCARDED:9803 · CARD_PLAYED:9830 · SPELL_CAST:9840

