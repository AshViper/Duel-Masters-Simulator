---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/engine/engine.ts（11995行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L124 **export** interface `ApplyResult`
- L129 **export** fn `applyAction`
- L133 fn `applyOne`
- L148 **export** class `IllegalAction`
- L150 interface `Response`
- L224 **export** fn `describeTrigger`
- L234 **export** interface `PendingEffectItem`
- L246 **export** fn `pendingEffectList`
- L272 fn `civAssignable`
- L289 fn `bindSubjectFilters`
- L327 fn `bindCondition`
- L334 fn `bindEvent`
- L371 fn `bindChosen`
- L380 **export** class `Ctx`
- L11990 **export** fn `cancelableSource`

## メソッド

- L393 `handle`
- L523 `manualMoveByRule`
- L563 `manual`
- L571 `nextPhase`
- L578 `enterPhase`
- L584 `runPhase`
- L733 `turnSwitch`
- L800 `chargeMana`
- L813 `auraAttached`
- L823 `playCard`
- L938 `picksOwnShields`
- L944 `playAlt`
- L964 `payAlt`
- L1054 `battleBonus`
- L1073 `attack`
- L1111 `respond`
- L1134 `run`
- L1170 `insertFront`
- L1174 `flushTriggers`
- L1195 `faceDownUntapped`
- L1199 `offerHandTriggers`
- L1256 `pickManaToUntap`
- L1272 `gateCandidates`
- L1279 `gateReady`
- L1289 `fireZoneGates`
- L1305 `execZoneGate`
- L1349 `gachinkoCost`
- L1354 `gachinkoBottom`
- L1360 `addTrigger`
- L1365 `execPickTrigger`
- L1391 `takeResponse`
- L1398 `holdDiscard`
- L1411 `noteUse`
- L1416 `effectTasks`
- L1421 `exec`
- L3250 `hasShieldTrigger`
- L3256 `execShieldTrigger`
- L3316 `spellTriggerGranted`
- L3322 `shieldPlusUsed`
- L3327 `castlePlaced`
- L3332 `chosenCount`
- L3339 `conditionalTrigger`
- L3348 `execAttackSwap`
- L3432 `carryAttackCount`
- L3441 `stackFromBattle`
- L3472 `execCommandUnseal`
- L3529 `finalField`
- L3535 `sealsLocked`
- L3544 `sealCard`
- L3563 `afterSealRemoved`
- L3591 `crossGear`
- L3604 `godLinkHeads`
- L3623 `linkGod`
- L3634 `checkForcedAttack`
- L3640 `gearFromUnder`
- L3657 `godHead`
- L3661 `execLeave`
- L4244 `payCandidates`
- L4307 `discardingPlayer`
- L4313 `execEffect`
- L9532 `useFree`
- L9579 `playFree`
- L9615 `becomeTopCreature`
- L9634 `execMove`
- L9776 `popTop`
- L9799 `faceUpShields`
- L9805 `removeFromShield`
- L9824 `selfUntargetable`
- L9831 `placeOnShield`
- L9854 `putUnder`
- L9882 `deckLookReplaced`
- L9889 `underPlaced`
- L9895 `fireHyperspatialTriggers`
- L9910 `setTapped`
- L9919 `moveTo`
- L9929 `putEvolutionFree`
- L9976 `evolveTask`
- L9980 `putIntoBattle`
- L10002 `lookAtTop`
- L10171 `awakenLink`
- L10215 `equipEvolveLink`
- L10251 `splitGodLink`
- L10263 `unlink`
- L10286 `removeOwnSeals`
- L10321 `soulRaid`
- L10354 `stacked`
- L10362 `withTargets`
- L10561 `abilityTasks`
- L10577 `fireElementEntered`
- L10587 `doublesLeave`
- L10594 `turnTriggers`
- L10604 `superTriggerLocked`
- L10612 `triggerFrom`
- L10726 `addSimultaneousSubject`
- L10738 `untapCreature`
- L10758 `graveWatchers`
- L10762 `awake`
- L10767 `triggerOthers`
- L10775 `whoMatches`
- L10780 `emit`
- L11182 `random`
- L11188 `shuffle`
- L11203 `shuffled`
- L11213 `topOfDeck`
- L11218 `draw`
- L11280 `deckToGrave`
- L11290 `shieldStays`
- L11294 `gachinkoWonBy`
- L11301 `tapPay`
- L11309 `moveCard`
- L11671 `deckLockedBy`
- L11676 `checkStateBased`
- L11743 `gameOver`
- L11771 `sendUnderToDeckBottom`
- L11786 `avertLossFromHand`
- L11809 `avertLossDestroySelf`
- L11872 `avertLossDestroyOwn`
- L11920 `avertLossUnder`
- L11936 `avertLoss`
- L11976 `name`
- L11984 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:397 · CROSS:399 · HYPERIZE:412 · CANCEL_EFFECT:421 · CONCEDE:431 · MANUAL_MOVE:434 · MANUAL_TAP:445 · MANUAL_DRAW:450 · MANUAL_SHUFFLE:455 · MANUAL_POWER:460 · MANUAL_LOG:465 · NEXT_PHASE:475 · END_TURN:478 · CHARGE_MANA:481 · PLAY_CARD:483 · ATTACK:486 · TAP_ABILITY:488

### runPhase
start:591 · draw:678 · end:688

### exec
phase:1424 · elseMana:1428 · costPick:1438 · turnSwitch:1460 · effect:1464 · denyTriggers:1501 · confirmOptional:1521 · castSpell:1541 · spellToGrave:1659 · enterBattle:1866 · leave:2262 · commandUnseal:2270 · attackSwap:2273 · attackSwapOrder:2276 · pickTrigger:2289 · stepTrigger:2292 · abilityEnd:2317 · kirifudash:2320 · attackEnd:2336 · linkRelease:2381 · hyperize:2399 · blockStep:2420 · attackResolve:2451 · directAttack:2480 · battle:2486 · battleWon:2751 · beforeBreak:2760 · breakShields:2772 · shieldTrigger:3227 · orderShieldTriggers:3230

### execLeave
stay:3823 · foeTopParity:3826 · discardSelf:3844 · effects:3847 · flipSource:3850 · foeBreaksShield:3856 · releaseCellToHyper:3860 · tapSource:3873 · tapSelf:3876 · underSource:3879 · millCheck:3882 · shedUnder:3894 · underToDeckBottom:3909 · gearBack:3919 · awakenSelf:3929 · unflip:3932 · shedTop:3948 · seal:3962 · escape:3971 · selfToMana:3981 · destroySelf:3984 · shieldToGrave:3987 · forbiddenCores:4002 · detachGear:4012 · faceUpShieldDown:4017 · faceUpShieldToGrave:4028 · avertCost:4046 · payCards:4079 · destroyOther:4141

### execEffect
draw:4323 · addManaFromDeck:4356 · addShieldFromDeck:4358 · choose:4366 · nextSummonDiscount:4371 · sealSelf:4382 · sealToDeckBottom:4385 · useTopIfNamed:4392 · eachChosen:4407 · openPack:4414 · swapShieldsDeck:4445 · castleToHand:4462 · enterOnCards:4477 · grSideways:4492 · grTopToMana:4499 · drawPerManaCivThenBottom:4506 · drawExtra:4514 · peekTopPlay:4517 · manaThenReveal:4529 · gStrikeUsed:4546 · kingCombine:4550 · gachinkoPlay:4566 · twinSpellsThenEnter:4588 · swapElementMana:4610 · markUsed:4637 · deckTopTo:4642 · revealUntilSameCost:4716 · discardRandom:4738 · discardSwap:4783 · faceDownShieldCards:4809 · topTwoAsShield:4819 · fightEach:4834 · offerTrigger:4845 · payTopCard:4848 · paidSummon:4880 · searchEvolveOntoSource:4935 · revealTopMulticolor:4955 · kingSpellDone:4962 · destroyDuplicates:4966 · seal:4984 · repeatSummonTriggers:4988 · parityLock:4995 · stackTwo:5005 · linkGods:5027 · lockSpellCost:5051 · gachinkoRepeat:5061 · revealDistinctTypes:5095 · markUsed:5116 · lockSpellCiv:5119 · graveAuraByDestroyedCost:5136 · grTopToBottom:5153 · untapFormerUnder:5165 · underRandomToGrave:5169 · discardUnder:5183 · optional:5251 · opponentMay:5261 · sBack:5265 · ifChosen:5276 · repeat:5281 · chooseDest:5325 · revealTopAll:5345 · revealUntil:5372 · revealPairByDiscard:5440 · returnThisSpell:5450 · soulRelease:5456 · winIfLastUnder:5475 · extraTurnPerTop:5483 · moveUnderMany:5490 · revealTopLure:5526 · markCreature:5554 · swapShieldDeckTop:5558 · splitPiles:5585 · raceTopThree:5609 · tuckUnder:5639 · flipAll:5656 · flipChosenPsychic:5667 · lockCostOfChosen:5682 · hyperPerChosenCost:5693 · equipChosenWeapon:5698 · attachGear:5723 · buzzRenda:5753 · upToTimes:5793 · magibomber:5803 · attachSelfToAttacker:5837 · lookAttachAura:5842 · grPerOtherAura:5878 · moveAura:5887 · grPerExcess:5894 · recastSelf:5899 · kirikoSpells:5912 · jojoMax:5952 · magiFight:5960 · setFoePower:5967 · downByChosenCards:5971 · downByHostAuras:5976 · breakAllButOne:5982 · destroyBelowEvent:5996 · showOneFoeChooses:6004 · sameCostBottom:6025 · jokersSlot:6038 · randomHandSwap:6070 · jankenStreak:6088 · extraBreakPerChosen:6100 · attackToll:6106 · repeatSpell:6123 · auraFromGraveToHost:6130 · eventUnderNeo:6144 · castSameNameFromDeck:6156 · spellRevealDuel:6170 · stripExLifeBattle:6183 · returnLeftThisTurn:6201 · forceUntap:6214 · crossFromMana:6217 · underNeoSelf:6222 · returnSelfOnWin:6235 · bottomIfNamed:6240 · summonFromTopThenDie:6256 · gearPerDragon:6278 · peekShieldPair:6302 · topThenSelfOnIt:6329 · evolveEventFromGrave:6342 · eachPickManaFaceDown:6359 · lockNameIfMulti:6375 · handBottomPerChosen:6381 · drawAllButBottom:6386 · auraFromGrave:6391 · blockedFoeDown:6397 · revealUntilDestroySmaller:6402 · tapManaQuake:6413 · revealFoePickBury:6437 · budgetPutFromManaGrave:6452 · revealAllRacePutOne:6476 · holdInHyperspatial:6501 · returnHeld:6506 · equipFromHyper:6514 · chooseRace:6540 · revealSpellsUnderSelf:6562 · castSpellUnderSelf:6574 · sabakiZ:6592 · tamaseedsBecomeCreatures:6598 · zeronLink:6601 · zeronBirth:6610 · zeroFoePower:6624 · civBury:6627 · buryOrdered:6652 · voidChoice:6667 · voidPut:6703 · crossSelf:6716 · mustAttackDestroy:6718 · underShield:6725 · crossToEvent:6744 · recross:6748 · yobinionFor:6763 · evolveOntoSelf:6774 · launcherE:6801 · returnBattlers:6832 · stripAllUnder:6838 · shuffleShields:6848 · returnUnderOfChosen:6860 · deckUnderChosen:6870 · thrillingThree:6883 · lockAllBut:6891 · manual:6909 · extraTurn:6921 · foeTopCost:6928 · addCivTurn:6937 · addRaceTurn:6941 · ifTopAll:6952 · flipAnyOwn:6959 · chosenOnTop:6970 · skipRestOfTurn:6975 · ownerTopOrBottom:6984 · chooseName:6997 · useOnce:7017 · zoneGate:7022 · dSwitchFlip:7024 · janken:7030 · evolvePerOwn:7069 · drawByIllustrator:7086 · putPerOwnCost:7100 · winGame:7109 · breakShields:7113 · doubleAttackTriggers:7116 · selfAction:7120 · turnStatic:7184 · unlinkGod:7213 · playFree:7232 · creaturesOntoShields:7251 · searchShowKeepOne:7278 · spergia:7303 · orderDeckTop:7317 · drawPerShieldTaken:7333 · paySuzaku:7338 · discardToCounter:7357 · foeMayCastThis:7371 · castEventSpell:7394 · foeShieldPerBuried:7405 · auraFollow:7418 · useShieldFaceUps:7430 · mayFaceUpDeckTop:7463 · cancelAttack:7477 · flipSelf:7487 · destroyTopCard:7515 · skipBattle:7533 · swapHandMana:7536 · redrawHand:7548 · splitFate:7558 · castSelfTwin:7589 · castOwnTwin:7594 · atNextTurnStart:7613 · atTurnEnd:7614 · useAbilityOf:7618 · godLink:7663 · godUnlink:7678 · swapGraveMana:7689 · shieldForce:7698 · dynamo:7714 · shieldStack:7725 · shieldPlus:7743 · handPlay:7787 · revealTopUse:7823 · ninjaChange:7913 · payMana:7933 · nextUseDiscount:7945 · reorderGr:7948 · peekTopVivid:7961 · auraFromMana:7979 · gatherAuras:7993 · moveAuraToOtherGr:7994 · destroyHostAfterBlock:8014 · revealDistinctRaces:8023 · chooseUntap:8043 · countOlUse:8056 · grSummon:8064 · afterAttack:8075 · unlockHyper:8083 · drawWhenDestroyed:8088 · protectBelowChosen:8092 · ownerChoose:8099 · deckSpellDuel:8111 · stealSpells:8140 · noUntapWhileSource:8162 · pickEachCivFromGrave:8167 · revealMatching:8187 · doubleNextEnterTrigger:8212 · borrowAbilities:8215 · bottomThenEvolveSelf:8223 · skipNextUntap:8233 · shuffleElement:8240 · chooseNumber:8253 · numberFromChosen:8263 · lookAtHand:8268 · tapOrUntap:8273 · millFoeUntilCreature:8291 · civPick:8313 · echoFoeHand:8348 · popcorn:8378 · duelistLink:8403 · foeManaZero:8431 · breakAllButChosen:8434 · markLeaveIfAttacked:8440 · openToAttack:8443 · lockPair:8446 · bottomAndRevive:8453 · revealPerHit:8470 · holdTappedBySource:8477 · unblockedDynamoBreak:8480 · revealSpellToCast:8484 · foePicksMyHand:8501 · revealUntilPair:8513 · shuffleInAndDraw:8529 · deckSameNameForChosen:8546 · gacha:8551 · colorlessExtraBreak:8559 · revealPick:8566 · handUnderCreature:8596 · formerAurasToHand:8610 · grPickSummon:8613 · formerUnderToHand:8632 · foeBuryFaceUp:8636 · putDragheartCreature:8655 · announce:8671 · loseGame:8674 · putSelfFromHand:8677 · fight:8680 · fightPair:8689 · gachinko:8726 · flipShieldFace:8755 · destroyAttackTarget:8761 · uncrossAll:8766 · millDestroyCheaper:8770 · crossFormerGears:8779 · askDiscardShield:8786 · swapBlocker:8795 · gearAndHost:8803 · forceBlock:8813 · conditional:8822 · chooseOne:8827 · lookAtTop:8861 · pickAttackTarget:8864 · redirectAttack:8880 · putSelfOnto:8895 · becomeChosen:8908 · lockAttackUpToChosenCost:8917 · enterFromGrave:8924 · castManaTwins:8927 · mekuraidDone:8963 · powerMod:8969 · grantKeyword:8993 · move:9019 · foeTappedToPile:9025 · millUntil:9031 · ownerSacrifice:9041 · bounce:9046 · toHand:9047 · shieldToHand:9048 · graveyardToHand:9049 · toMana:9050 · toGraveyard:9051 · toShield:9052 · toDeckBottom:9053 · toDeckTop:9054 · putIntoBattle:9055 · battleStrongest:9057 · destroy:9075 · ignoreStayThisTurn:9086 · tap:9089 · untap:9096 · turnFaceDown:9103 · putSelfIntoBattle:9108 · warpSummon:9115 · shuffleDeck:9127 · graveToDeckBottom:9134 · keepOneEachToDeck:9157 · graveyardToDeck:9208 · refreshHandShields:9239 · selfUnder:9270 · underOrShieldPile:9283 · revealTopUseOr:9331 · peekTopUse:9348 · powerPerTop:9383 · revealTopCard:9390 · playRevealed:9452 · soulRaid:9476 · removeOwnSeals:9478 · equipEvolveLink:9480 · awakenLink:9483 · shieldGamble:9486 · playFromHandFree:9506

### execMove
abyss:9679 · battle:9688 · under:9708 · deckTop:9711 · deckBottom:9723 · shieldTop:9725

### emit
CARD_DRAWN:10786 · CREATURE_SUMMONED:10792 · CREATURE_DESTROYED:10888 · CARD_MOVED:10942 · CREATURE_LEFT:10982 · ATTACK_DECLARED:10994 · CREATURE_TAPPED:11026 · SHIELD_LEFT:11041 · UNDER_LEFT:11056 · CARD_TARGETED:11063 · BLOCKED:11070 · BATTLE_WON:11080 · TURN_STARTED:11100 · TURN_ENDED:11103 · BROKE_SHIELDS:11106 · SHIELD_BROKEN:11114 · SHIELD_ADDED:11119 · CARD_DISCARDED:11126 · CARD_PLAYED:11154 · SPELL_CAST:11164

