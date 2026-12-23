---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10619行）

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
- L10614 **export** fn `cancelableSource`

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
- L914 `picksOwnShields`
- L920 `playAlt`
- L940 `payAlt`
- L1030 `battleBonus`
- L1049 `attack`
- L1087 `respond`
- L1110 `run`
- L1146 `insertFront`
- L1150 `flushTriggers`
- L1171 `faceDownUntapped`
- L1175 `offerHandTriggers`
- L1232 `pickManaToUntap`
- L1248 `gateCandidates`
- L1255 `gateReady`
- L1265 `fireZoneGates`
- L1281 `execZoneGate`
- L1324 `addTrigger`
- L1329 `execPickTrigger`
- L1355 `takeResponse`
- L1362 `holdDiscard`
- L1375 `noteUse`
- L1380 `effectTasks`
- L1385 `exec`
- L3005 `hasShieldTrigger`
- L3011 `execShieldTrigger`
- L3071 `spellTriggerGranted`
- L3078 `chosenCount`
- L3085 `conditionalTrigger`
- L3094 `execAttackSwap`
- L3178 `carryAttackCount`
- L3187 `stackFromBattle`
- L3218 `execCommandUnseal`
- L3275 `finalField`
- L3281 `sealsLocked`
- L3290 `sealCard`
- L3309 `afterSealRemoved`
- L3337 `crossGear`
- L3344 `godLinkHeads`
- L3361 `linkGod`
- L3372 `checkForcedAttack`
- L3378 `gearFromUnder`
- L3395 `godHead`
- L3399 `execLeave`
- L3919 `payCandidates`
- L3979 `discardingPlayer`
- L3985 `execEffect`
- L8331 `useFree`
- L8378 `playFree`
- L8414 `becomeTopCreature`
- L8433 `execMove`
- L8575 `popTop`
- L8598 `faceUpShields`
- L8604 `removeFromShield`
- L8622 `placeOnShield`
- L8645 `putUnder`
- L8673 `deckLookReplaced`
- L8680 `underPlaced`
- L8686 `fireHyperspatialTriggers`
- L8701 `setTapped`
- L8710 `moveTo`
- L8720 `putEvolutionFree`
- L8767 `evolveTask`
- L8771 `putIntoBattle`
- L8793 `lookAtTop`
- L8961 `awakenLink`
- L9005 `equipEvolveLink`
- L9040 `unlink`
- L9062 `removeOwnSeals`
- L9097 `soulRaid`
- L9130 `stacked`
- L9138 `withTargets`
- L9330 `abilityTasks`
- L9346 `fireElementEntered`
- L9356 `doublesLeave`
- L9363 `turnTriggers`
- L9373 `superTriggerLocked`
- L9377 `triggerFrom`
- L9447 `addSimultaneousSubject`
- L9459 `untapCreature`
- L9475 `graveWatchers`
- L9479 `awake`
- L9484 `triggerOthers`
- L9492 `whoMatches`
- L9497 `emit`
- L9890 `random`
- L9896 `shuffle`
- L9911 `topOfDeck`
- L9916 `draw`
- L9978 `deckToGrave`
- L9988 `shieldStays`
- L9992 `moveCard`
- L10305 `deckLockedBy`
- L10310 `checkStateBased`
- L10375 `gameOver`
- L10401 `sendUnderToDeckBottom`
- L10416 `avertLossFromHand`
- L10439 `avertLossDestroySelf`
- L10494 `avertLossDestroyOwn`
- L10540 `avertLossUnder`
- L10556 `avertLoss`
- L10600 `name`
- L10608 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:388 · CROSS:390 · HYPERIZE:403 · CANCEL_EFFECT:412 · CONCEDE:422 · MANUAL_MOVE:425 · MANUAL_TAP:436 · MANUAL_DRAW:441 · MANUAL_SHUFFLE:446 · MANUAL_POWER:451 · MANUAL_LOG:456 · NEXT_PHASE:466 · END_TURN:469 · CHARGE_MANA:472 · PLAY_CARD:474 · ATTACK:477 · TAP_ABILITY:479

### runPhase
start:577 · draw:664 · end:674

### exec
phase:1388 · elseMana:1392 · costPick:1402 · turnSwitch:1424 · effect:1428 · denyTriggers:1465 · confirmOptional:1485 · castSpell:1505 · spellToGrave:1623 · enterBattle:1815 · leave:2191 · commandUnseal:2199 · attackSwap:2202 · attackSwapOrder:2205 · pickTrigger:2218 · stepTrigger:2221 · abilityEnd:2246 · kirifudash:2249 · attackEnd:2265 · linkRelease:2308 · hyperize:2326 · blockStep:2347 · attackResolve:2378 · directAttack:2407 · battle:2413 · battleWon:2621 · beforeBreak:2625 · breakShields:2633 · shieldTrigger:2982 · orderShieldTriggers:2985

### execLeave
stay:3543 · foeTopParity:3546 · discardSelf:3564 · effects:3567 · flipSource:3570 · foeBreaksShield:3576 · releaseCellToHyper:3580 · tapSource:3593 · tapSelf:3596 · underSource:3599 · millCheck:3602 · shedUnder:3614 · underToDeckBottom:3629 · gearBack:3639 · awakenSelf:3649 · unflip:3652 · shedTop:3666 · seal:3680 · escape:3689 · selfToMana:3699 · destroySelf:3702 · shieldToGrave:3705 · forbiddenCores:3720 · detachGear:3730 · faceUpShieldDown:3735 · faceUpShieldToGrave:3746 · avertCost:3764 · payCards:3797 · destroyOther:3836

### execEffect
draw:3995 · addManaFromDeck:4028 · addShieldFromDeck:4030 · choose:4038 · nextSummonDiscount:4043 · sealSelf:4054 · sealToDeckBottom:4057 · useTopIfNamed:4064 · eachChosen:4079 · openPack:4086 · swapShieldsDeck:4117 · castleToHand:4134 · enterOnCards:4149 · grSideways:4164 · grTopToMana:4171 · drawPerManaCivThenBottom:4178 · drawExtra:4186 · peekTopPlay:4189 · manaThenReveal:4201 · gStrikeUsed:4218 · kingCombine:4221 · gachinkoPlay:4233 · twinSpellsThenEnter:4255 · swapElementMana:4277 · markUsed:4304 · deckTopTo:4309 · revealUntilSameCost:4382 · discardRandom:4404 · discardSwap:4448 · faceDownShieldCards:4474 · topTwoAsShield:4484 · fightEach:4499 · payTopCard:4510 · paidSummon:4541 · searchEvolveOntoSource:4596 · revealTopMulticolor:4616 · kingSpellDone:4623 · destroyDuplicates:4627 · seal:4645 · repeatSummonTriggers:4649 · parityLock:4656 · stackTwo:4666 · linkGods:4688 · lockSpellCost:4712 · gachinkoRepeat:4722 · revealDistinctTypes:4754 · markUsed:4775 · lockSpellCiv:4778 · graveAuraByDestroyedCost:4795 · grTopToBottom:4812 · untapFormerUnder:4824 · underRandomToGrave:4828 · discardUnder:4842 · optional:4908 · opponentMay:4918 · sBack:4922 · ifChosen:4933 · repeat:4938 · chooseDest:4971 · revealTopAll:4991 · revealUntil:5018 · revealPairByDiscard:5081 · returnThisSpell:5091 · soulRelease:5094 · winIfLastUnder:5112 · extraTurnPerTop:5120 · moveUnderMany:5127 · revealTopLure:5163 · markCreature:5191 · swapShieldDeckTop:5195 · splitPiles:5222 · raceTopThree:5246 · tuckUnder:5276 · flipAll:5293 · flipChosenPsychic:5304 · lockCostOfChosen:5319 · hyperPerChosenCost:5330 · equipChosenWeapon:5335 · attachGear:5360 · buzzRenda:5390 · upToTimes:5430 · magibomber:5440 · attachSelfToAttacker:5474 · lookAttachAura:5479 · grPerOtherAura:5515 · moveAura:5524 · grPerExcess:5531 · recastSelf:5536 · kirikoSpells:5549 · jojoMax:5589 · magiFight:5597 · auraFromGrave:5603 · blockedFoeDown:5609 · revealUntilDestroySmaller:5614 · tapManaQuake:5625 · revealFoePickBury:5649 · budgetPutFromManaGrave:5664 · revealAllRacePutOne:5688 · holdInHyperspatial:5713 · returnHeld:5718 · equipFromHyper:5726 · chooseRace:5752 · revealSpellsUnderSelf:5770 · castSpellUnderSelf:5782 · sabakiZ:5800 · tamaseedsBecomeCreatures:5806 · zeronLink:5809 · zeronBirth:5818 · zeroFoePower:5832 · civBury:5835 · buryOrdered:5860 · voidChoice:5875 · voidPut:5911 · crossSelf:5924 · mustAttackDestroy:5926 · underShield:5933 · crossToEvent:5951 · recross:5955 · yobinionFor:5970 · evolveOntoSelf:5981 · launcherE:6008 · lockAllBut:6039 · manual:6057 · extraTurn:6069 · foeTopCost:6076 · addRaceTurn:6085 · ifTopAll:6096 · flipAnyOwn:6103 · chosenOnTop:6114 · skipRestOfTurn:6119 · ownerTopOrBottom:6128 · chooseName:6141 · useOnce:6161 · zoneGate:6166 · dSwitchFlip:6168 · janken:6174 · evolvePerOwn:6213 · drawByIllustrator:6230 · putPerOwnCost:6244 · winGame:6253 · breakShields:6257 · selfAction:6260 · turnStatic:6324 · playFree:6353 · cancelAttack:6370 · flipSelf:6380 · destroyTopCard:6404 · skipBattle:6422 · swapHandMana:6425 · redrawHand:6437 · splitFate:6447 · castSelfTwin:6478 · castOwnTwin:6483 · atNextTurnStart:6502 · atTurnEnd:6503 · useAbilityOf:6507 · godLink:6552 · godUnlink:6567 · swapGraveMana:6585 · shieldForce:6594 · dynamo:6610 · shieldPlus:6621 · handPlay:6663 · revealTopUse:6699 · ninjaChange:6789 · payMana:6809 · nextUseDiscount:6821 · reorderGr:6824 · peekTopVivid:6837 · auraFromMana:6855 · gatherAuras:6869 · moveAuraToOtherGr:6870 · destroyHostAfterBlock:6890 · revealDistinctRaces:6899 · chooseUntap:6919 · countOlUse:6932 · grSummon:6940 · afterAttack:6951 · unlockHyper:6959 · drawWhenDestroyed:6964 · protectBelowChosen:6968 · ownerChoose:6975 · deckSpellDuel:6987 · stealSpells:7016 · noUntapWhileSource:7038 · pickEachCivFromGrave:7043 · revealMatching:7063 · doubleNextEnterTrigger:7086 · borrowAbilities:7089 · bottomThenEvolveSelf:7097 · skipNextUntap:7107 · shuffleElement:7114 · chooseNumber:7127 · numberFromChosen:7137 · lookAtHand:7142 · tapOrUntap:7147 · millFoeUntilCreature:7165 · civPick:7187 · echoFoeHand:7222 · popcorn:7252 · duelistLink:7277 · foeManaZero:7305 · breakAllButChosen:7308 · markLeaveIfAttacked:7314 · openToAttack:7317 · lockPair:7320 · bottomAndRevive:7327 · revealPerHit:7344 · holdTappedBySource:7351 · unblockedDynamoBreak:7354 · revealSpellToCast:7358 · foePicksMyHand:7375 · deckSameNameForChosen:7387 · colorlessExtraBreak:7392 · revealPick:7399 · handUnderCreature:7429 · formerAurasToHand:7443 · grPickSummon:7446 · formerUnderToHand:7465 · foeBuryFaceUp:7469 · putDragheartCreature:7488 · announce:7504 · loseGame:7507 · putSelfFromHand:7510 · fight:7513 · fightPair:7522 · gachinko:7559 · flipShieldFace:7587 · destroyAttackTarget:7593 · uncrossAll:7598 · millDestroyCheaper:7602 · crossFormerGears:7611 · askDiscardShield:7618 · swapBlocker:7627 · gearAndHost:7635 · forceBlock:7645 · conditional:7654 · chooseOne:7659 · lookAtTop:7693 · pickAttackTarget:7696 · redirectAttack:7712 · putSelfOnto:7727 · becomeChosen:7740 · lockAttackUpToChosenCost:7749 · enterFromGrave:7756 · castManaTwins:7759 · mekuraidDone:7795 · powerMod:7801 · grantKeyword:7824 · move:7850 · foeTappedToPile:7856 · millUntil:7862 · ownerSacrifice:7872 · bounce:7877 · toHand:7878 · shieldToHand:7879 · graveyardToHand:7880 · toMana:7881 · toGraveyard:7882 · toShield:7883 · toDeckBottom:7884 · toDeckTop:7885 · putIntoBattle:7886 · destroy:7888 · ignoreStayThisTurn:7898 · tap:7901 · untap:7907 · turnFaceDown:7914 · putSelfIntoBattle:7919 · warpSummon:7926 · shuffleDeck:7938 · graveToDeckBottom:7945 · keepOneEachToDeck:7968 · graveyardToDeck:8019 · refreshHandShields:8050 · selfUnder:8081 · underOrShieldPile:8094 · revealTopUseOr:8142 · peekTopUse:8159 · revealTopCard:8194 · playRevealed:8251 · soulRaid:8275 · removeOwnSeals:8277 · equipEvolveLink:8279 · awakenLink:8282 · shieldGamble:8285 · playFromHandFree:8305

### execMove
abyss:8478 · battle:8487 · under:8507 · deckTop:8510 · deckBottom:8522 · shieldTop:8524

### emit
CARD_DRAWN:9503 · CREATURE_SUMMONED:9509 · CREATURE_DESTROYED:9603 · CARD_MOVED:9654 · CREATURE_LEFT:9693 · ATTACK_DECLARED:9705 · CREATURE_TAPPED:9736 · SHIELD_LEFT:9751 · UNDER_LEFT:9766 · CARD_TARGETED:9773 · BLOCKED:9780 · BATTLE_WON:9794 · TURN_STARTED:9810 · TURN_ENDED:9813 · BROKE_SHIELDS:9816 · SHIELD_BROKEN:9824 · SHIELD_ADDED:9829 · CARD_DISCARDED:9836 · CARD_PLAYED:9863 · SPELL_CAST:9873

