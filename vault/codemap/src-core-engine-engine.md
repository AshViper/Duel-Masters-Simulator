---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/engine/engine.ts（12005行）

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
- L12000 **export** fn `cancelableSource`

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
- L9535 `useFree`
- L9582 `playFree`
- L9618 `becomeTopCreature`
- L9637 `execMove`
- L9779 `popTop`
- L9802 `faceUpShields`
- L9808 `removeFromShield`
- L9827 `selfUntargetable`
- L9834 `placeOnShield`
- L9857 `putUnder`
- L9885 `deckLookReplaced`
- L9892 `underPlaced`
- L9898 `fireHyperspatialTriggers`
- L9913 `setTapped`
- L9922 `moveTo`
- L9932 `putEvolutionFree`
- L9979 `evolveTask`
- L9983 `putIntoBattle`
- L10005 `lookAtTop`
- L10174 `awakenLink`
- L10218 `equipEvolveLink`
- L10254 `splitGodLink`
- L10266 `unlink`
- L10289 `removeOwnSeals`
- L10324 `soulRaid`
- L10357 `stacked`
- L10365 `withTargets`
- L10564 `abilityTasks`
- L10580 `fireElementEntered`
- L10590 `doublesLeave`
- L10597 `turnTriggers`
- L10607 `superTriggerLocked`
- L10615 `triggerFrom`
- L10729 `addSimultaneousSubject`
- L10741 `untapCreature`
- L10761 `graveWatchers`
- L10765 `awake`
- L10770 `triggerOthers`
- L10778 `whoMatches`
- L10783 `emit`
- L11185 `random`
- L11191 `shuffle`
- L11206 `shuffled`
- L11216 `topOfDeck`
- L11221 `draw`
- L11283 `deckToGrave`
- L11293 `shieldStays`
- L11297 `gachinkoWonBy`
- L11304 `tapPay`
- L11312 `moveCard`
- L11681 `deckLockedBy`
- L11686 `checkStateBased`
- L11753 `gameOver`
- L11781 `sendUnderToDeckBottom`
- L11796 `avertLossFromHand`
- L11819 `avertLossDestroySelf`
- L11882 `avertLossDestroyOwn`
- L11930 `avertLossUnder`
- L11946 `avertLoss`
- L11986 `name`
- L11994 `log`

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
draw:4323 · addManaFromDeck:4356 · addShieldFromDeck:4358 · choose:4366 · nextSummonDiscount:4371 · sealSelf:4382 · sealToDeckBottom:4385 · useTopIfNamed:4392 · eachChosen:4407 · openPack:4414 · swapShieldsDeck:4445 · castleToHand:4462 · enterOnCards:4477 · grSideways:4492 · grTopToMana:4499 · drawPerManaCivThenBottom:4506 · drawExtra:4514 · peekTopPlay:4517 · manaThenReveal:4529 · gStrikeUsed:4546 · kingCombine:4550 · gachinkoPlay:4566 · twinSpellsThenEnter:4588 · swapElementMana:4610 · markUsed:4637 · deckTopTo:4642 · revealUntilSameCost:4716 · discardRandom:4738 · discardSwap:4783 · faceDownShieldCards:4809 · topTwoAsShield:4819 · fightEach:4834 · offerTrigger:4845 · payTopCard:4848 · paidSummon:4880 · searchEvolveOntoSource:4935 · revealTopMulticolor:4955 · kingSpellDone:4962 · destroyDuplicates:4966 · seal:4984 · repeatSummonTriggers:4988 · parityLock:4995 · stackTwo:5005 · linkGods:5027 · lockSpellCost:5051 · gachinkoRepeat:5061 · revealDistinctTypes:5095 · markUsed:5116 · lockSpellCiv:5119 · graveAuraByDestroyedCost:5136 · grTopToBottom:5153 · untapFormerUnder:5165 · underRandomToGrave:5169 · discardUnder:5183 · optional:5251 · opponentMay:5261 · sBack:5265 · ifChosen:5276 · repeat:5281 · chooseDest:5325 · revealTopAll:5345 · revealUntil:5372 · revealPairByDiscard:5440 · returnThisSpell:5450 · soulRelease:5456 · winIfLastUnder:5475 · extraTurnPerTop:5483 · moveUnderMany:5490 · revealTopLure:5526 · markCreature:5554 · swapShieldDeckTop:5558 · splitPiles:5585 · raceTopThree:5609 · tuckUnder:5639 · flipAll:5656 · flipChosenPsychic:5667 · lockCostOfChosen:5682 · hyperPerChosenCost:5693 · equipChosenWeapon:5698 · attachGear:5723 · buzzRenda:5753 · upToTimes:5793 · magibomber:5803 · attachSelfToAttacker:5837 · lookAttachAura:5842 · grPerOtherAura:5878 · moveAura:5887 · grPerExcess:5894 · recastSelf:5899 · kirikoSpells:5912 · jojoMax:5952 · magiFight:5960 · setFoePower:5967 · downByChosenCards:5971 · downByHostAuras:5976 · breakAllButOne:5982 · destroyBelowEvent:5996 · showOneFoeChooses:6004 · sameCostBottom:6025 · jokersSlot:6038 · randomHandSwap:6070 · jankenStreak:6088 · extraBreakPerChosen:6100 · attackToll:6106 · repeatSpell:6123 · auraFromGraveToHost:6130 · eventUnderNeo:6144 · castSameNameFromDeck:6156 · spellRevealDuel:6170 · stripExLifeBattle:6183 · returnLeftThisTurn:6201 · forceUntap:6214 · crossFromMana:6217 · underNeoSelf:6222 · returnSelfOnWin:6235 · bottomIfNamed:6240 · summonFromTopThenDie:6256 · gearPerDragon:6278 · peekShieldPair:6302 · topThenSelfOnIt:6329 · evolveEventFromGrave:6342 · eachPickManaFaceDown:6359 · lockNameIfMulti:6375 · handBottomPerChosen:6381 · drawAllButBottom:6386 · auraFromGrave:6391 · blockedFoeDown:6397 · revealUntilDestroySmaller:6402 · tapManaQuake:6413 · revealFoePickBury:6437 · budgetPutFromManaGrave:6452 · revealAllRacePutOne:6476 · holdInHyperspatial:6501 · returnHeld:6506 · equipFromHyper:6514 · chooseRace:6540 · revealSpellsUnderSelf:6562 · castSpellUnderSelf:6574 · sabakiZ:6592 · tamaseedsBecomeCreatures:6598 · zeronLink:6601 · zeronBirth:6610 · zeroFoePower:6624 · civBury:6627 · buryOrdered:6652 · voidChoice:6667 · voidPut:6703 · crossSelf:6716 · mustAttackDestroy:6718 · underShield:6725 · crossToEvent:6744 · recross:6748 · yobinionFor:6763 · evolveOntoSelf:6774 · launcherE:6801 · returnBattlers:6832 · stripAllUnder:6838 · shuffleShields:6848 · returnUnderOfChosen:6860 · deckUnderChosen:6870 · thrillingThree:6883 · lockAllBut:6891 · manual:6909 · extraTurn:6921 · foeTopCost:6928 · addCivTurn:6937 · addRaceTurn:6941 · ifTopAll:6952 · flipAnyOwn:6959 · chosenOnTop:6970 · skipRestOfTurn:6975 · ownerTopOrBottom:6984 · chooseName:6997 · useOnce:7017 · zoneGate:7022 · dSwitchFlip:7024 · janken:7030 · evolvePerOwn:7069 · drawByIllustrator:7086 · putPerOwnCost:7100 · winGame:7109 · breakShields:7113 · doubleAttackTriggers:7116 · selfAction:7120 · graveFrom:7184 · turnStatic:7187 · unlinkGod:7216 · playFree:7235 · creaturesOntoShields:7254 · searchShowKeepOne:7281 · spergia:7306 · orderDeckTop:7320 · drawPerShieldTaken:7336 · paySuzaku:7341 · discardToCounter:7360 · foeMayCastThis:7374 · castEventSpell:7397 · foeShieldPerBuried:7408 · auraFollow:7421 · useShieldFaceUps:7433 · mayFaceUpDeckTop:7466 · cancelAttack:7480 · flipSelf:7490 · destroyTopCard:7518 · skipBattle:7536 · swapHandMana:7539 · redrawHand:7551 · splitFate:7561 · castSelfTwin:7592 · castOwnTwin:7597 · atNextTurnStart:7616 · atTurnEnd:7617 · useAbilityOf:7621 · godLink:7666 · godUnlink:7681 · swapGraveMana:7692 · shieldForce:7701 · dynamo:7717 · shieldStack:7728 · shieldPlus:7746 · handPlay:7790 · revealTopUse:7826 · ninjaChange:7916 · payMana:7936 · nextUseDiscount:7948 · reorderGr:7951 · peekTopVivid:7964 · auraFromMana:7982 · gatherAuras:7996 · moveAuraToOtherGr:7997 · destroyHostAfterBlock:8017 · revealDistinctRaces:8026 · chooseUntap:8046 · countOlUse:8059 · grSummon:8067 · afterAttack:8078 · unlockHyper:8086 · drawWhenDestroyed:8091 · protectBelowChosen:8095 · ownerChoose:8102 · deckSpellDuel:8114 · stealSpells:8143 · noUntapWhileSource:8165 · pickEachCivFromGrave:8170 · revealMatching:8190 · doubleNextEnterTrigger:8215 · borrowAbilities:8218 · bottomThenEvolveSelf:8226 · skipNextUntap:8236 · shuffleElement:8243 · chooseNumber:8256 · numberFromChosen:8266 · lookAtHand:8271 · tapOrUntap:8276 · millFoeUntilCreature:8294 · civPick:8316 · echoFoeHand:8351 · popcorn:8381 · duelistLink:8406 · foeManaZero:8434 · breakAllButChosen:8437 · markLeaveIfAttacked:8443 · openToAttack:8446 · lockPair:8449 · bottomAndRevive:8456 · revealPerHit:8473 · holdTappedBySource:8480 · unblockedDynamoBreak:8483 · revealSpellToCast:8487 · foePicksMyHand:8504 · revealUntilPair:8516 · shuffleInAndDraw:8532 · deckSameNameForChosen:8549 · gacha:8554 · colorlessExtraBreak:8562 · revealPick:8569 · handUnderCreature:8599 · formerAurasToHand:8613 · grPickSummon:8616 · formerUnderToHand:8635 · foeBuryFaceUp:8639 · putDragheartCreature:8658 · announce:8674 · loseGame:8677 · putSelfFromHand:8680 · fight:8683 · fightPair:8692 · gachinko:8729 · flipShieldFace:8758 · destroyAttackTarget:8764 · uncrossAll:8769 · millDestroyCheaper:8773 · crossFormerGears:8782 · askDiscardShield:8789 · swapBlocker:8798 · gearAndHost:8806 · forceBlock:8816 · conditional:8825 · chooseOne:8830 · lookAtTop:8864 · pickAttackTarget:8867 · redirectAttack:8883 · putSelfOnto:8898 · becomeChosen:8911 · lockAttackUpToChosenCost:8920 · enterFromGrave:8927 · castManaTwins:8930 · mekuraidDone:8966 · powerMod:8972 · grantKeyword:8996 · move:9022 · foeTappedToPile:9028 · millUntil:9034 · ownerSacrifice:9044 · bounce:9049 · toHand:9050 · shieldToHand:9051 · graveyardToHand:9052 · toMana:9053 · toGraveyard:9054 · toShield:9055 · toDeckBottom:9056 · toDeckTop:9057 · putIntoBattle:9058 · battleStrongest:9060 · destroy:9078 · ignoreStayThisTurn:9089 · tap:9092 · untap:9099 · turnFaceDown:9106 · putSelfIntoBattle:9111 · warpSummon:9118 · shuffleDeck:9130 · graveToDeckBottom:9137 · keepOneEachToDeck:9160 · graveyardToDeck:9211 · refreshHandShields:9242 · selfUnder:9273 · underOrShieldPile:9286 · revealTopUseOr:9334 · peekTopUse:9351 · powerPerTop:9386 · revealTopCard:9393 · playRevealed:9455 · soulRaid:9479 · removeOwnSeals:9481 · equipEvolveLink:9483 · awakenLink:9486 · shieldGamble:9489 · playFromHandFree:9509

### execMove
abyss:9682 · battle:9691 · under:9711 · deckTop:9714 · deckBottom:9726 · shieldTop:9728

### emit
CARD_DRAWN:10789 · CREATURE_SUMMONED:10795 · CREATURE_DESTROYED:10891 · CARD_MOVED:10945 · CREATURE_LEFT:10985 · ATTACK_DECLARED:10997 · CREATURE_TAPPED:11029 · SHIELD_LEFT:11044 · UNDER_LEFT:11059 · CARD_TARGETED:11066 · BLOCKED:11073 · BATTLE_WON:11083 · TURN_STARTED:11103 · TURN_ENDED:11106 · BROKE_SHIELDS:11109 · SHIELD_BROKEN:11117 · SHIELD_ADDED:11122 · CARD_DISCARDED:11129 · CARD_PLAYED:11157 · SPELL_CAST:11167

