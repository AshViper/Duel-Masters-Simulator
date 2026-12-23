---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10608行）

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
- L10603 **export** fn `cancelableSource`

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
- L3004 `hasShieldTrigger`
- L3010 `execShieldTrigger`
- L3070 `spellTriggerGranted`
- L3077 `chosenCount`
- L3084 `conditionalTrigger`
- L3093 `execAttackSwap`
- L3177 `carryAttackCount`
- L3186 `stackFromBattle`
- L3217 `execCommandUnseal`
- L3274 `finalField`
- L3280 `sealsLocked`
- L3289 `sealCard`
- L3308 `afterSealRemoved`
- L3336 `crossGear`
- L3343 `godLinkHeads`
- L3360 `linkGod`
- L3371 `checkForcedAttack`
- L3377 `gearFromUnder`
- L3394 `godHead`
- L3398 `execLeave`
- L3915 `payCandidates`
- L3975 `discardingPlayer`
- L3981 `execEffect`
- L8322 `useFree`
- L8369 `playFree`
- L8405 `becomeTopCreature`
- L8424 `execMove`
- L8566 `popTop`
- L8589 `faceUpShields`
- L8595 `removeFromShield`
- L8613 `placeOnShield`
- L8636 `putUnder`
- L8664 `deckLookReplaced`
- L8671 `underPlaced`
- L8677 `fireHyperspatialTriggers`
- L8692 `setTapped`
- L8701 `moveTo`
- L8711 `putEvolutionFree`
- L8758 `evolveTask`
- L8762 `putIntoBattle`
- L8784 `lookAtTop`
- L8952 `awakenLink`
- L8996 `equipEvolveLink`
- L9031 `unlink`
- L9053 `removeOwnSeals`
- L9088 `soulRaid`
- L9121 `stacked`
- L9129 `withTargets`
- L9321 `abilityTasks`
- L9337 `fireElementEntered`
- L9347 `doublesLeave`
- L9354 `turnTriggers`
- L9364 `superTriggerLocked`
- L9368 `triggerFrom`
- L9438 `addSimultaneousSubject`
- L9450 `untapCreature`
- L9466 `graveWatchers`
- L9470 `awake`
- L9475 `triggerOthers`
- L9483 `whoMatches`
- L9488 `emit`
- L9879 `random`
- L9885 `shuffle`
- L9900 `topOfDeck`
- L9905 `draw`
- L9967 `deckToGrave`
- L9977 `shieldStays`
- L9981 `moveCard`
- L10294 `deckLockedBy`
- L10299 `checkStateBased`
- L10364 `gameOver`
- L10390 `sendUnderToDeckBottom`
- L10405 `avertLossFromHand`
- L10428 `avertLossDestroySelf`
- L10483 `avertLossDestroyOwn`
- L10529 `avertLossUnder`
- L10545 `avertLoss`
- L10589 `name`
- L10597 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:387 · CROSS:389 · HYPERIZE:402 · CANCEL_EFFECT:411 · CONCEDE:421 · MANUAL_MOVE:424 · MANUAL_TAP:435 · MANUAL_DRAW:440 · MANUAL_SHUFFLE:445 · MANUAL_POWER:450 · MANUAL_LOG:455 · NEXT_PHASE:465 · END_TURN:468 · CHARGE_MANA:471 · PLAY_CARD:473 · ATTACK:476 · TAP_ABILITY:478

### runPhase
start:576 · draw:663 · end:673

### exec
phase:1387 · elseMana:1391 · costPick:1401 · turnSwitch:1423 · effect:1427 · denyTriggers:1464 · confirmOptional:1484 · castSpell:1504 · spellToGrave:1622 · enterBattle:1814 · leave:2190 · commandUnseal:2198 · attackSwap:2201 · attackSwapOrder:2204 · pickTrigger:2217 · stepTrigger:2220 · abilityEnd:2245 · kirifudash:2248 · attackEnd:2264 · linkRelease:2307 · hyperize:2325 · blockStep:2346 · attackResolve:2377 · directAttack:2406 · battle:2412 · battleWon:2620 · beforeBreak:2624 · breakShields:2632 · shieldTrigger:2981 · orderShieldTriggers:2984

### execLeave
stay:3542 · foeTopParity:3545 · discardSelf:3563 · effects:3566 · flipSource:3569 · foeBreaksShield:3575 · releaseCellToHyper:3579 · tapSource:3592 · tapSelf:3595 · millCheck:3598 · shedUnder:3610 · underToDeckBottom:3625 · gearBack:3635 · awakenSelf:3645 · unflip:3648 · shedTop:3662 · seal:3676 · escape:3685 · selfToMana:3695 · destroySelf:3698 · shieldToGrave:3701 · forbiddenCores:3716 · detachGear:3726 · faceUpShieldDown:3731 · faceUpShieldToGrave:3742 · avertCost:3760 · payCards:3793 · destroyOther:3832

### execEffect
draw:3991 · addManaFromDeck:4024 · addShieldFromDeck:4026 · choose:4034 · nextSummonDiscount:4039 · sealSelf:4050 · sealToDeckBottom:4053 · useTopIfNamed:4060 · eachChosen:4075 · openPack:4082 · swapShieldsDeck:4113 · castleToHand:4130 · enterOnCards:4145 · grSideways:4160 · grTopToMana:4167 · drawPerManaCivThenBottom:4174 · drawExtra:4182 · peekTopPlay:4185 · manaThenReveal:4197 · gStrikeUsed:4214 · kingCombine:4217 · gachinkoPlay:4229 · twinSpellsThenEnter:4251 · swapElementMana:4273 · markUsed:4300 · deckTopTo:4305 · revealUntilSameCost:4378 · discardRandom:4400 · discardSwap:4439 · faceDownShieldCards:4465 · topTwoAsShield:4475 · fightEach:4490 · payTopCard:4501 · paidSummon:4532 · searchEvolveOntoSource:4587 · revealTopMulticolor:4607 · kingSpellDone:4614 · destroyDuplicates:4618 · seal:4636 · repeatSummonTriggers:4640 · parityLock:4647 · stackTwo:4657 · linkGods:4679 · lockSpellCost:4703 · gachinkoRepeat:4713 · revealDistinctTypes:4745 · markUsed:4766 · lockSpellCiv:4769 · graveAuraByDestroyedCost:4786 · grTopToBottom:4803 · untapFormerUnder:4815 · underRandomToGrave:4819 · discardUnder:4833 · optional:4899 · opponentMay:4909 · sBack:4913 · ifChosen:4924 · repeat:4929 · chooseDest:4962 · revealTopAll:4982 · revealUntil:5009 · revealPairByDiscard:5072 · returnThisSpell:5082 · soulRelease:5085 · winIfLastUnder:5103 · extraTurnPerTop:5111 · moveUnderMany:5118 · revealTopLure:5154 · markCreature:5182 · swapShieldDeckTop:5186 · splitPiles:5213 · raceTopThree:5237 · tuckUnder:5267 · flipAll:5284 · flipChosenPsychic:5295 · lockCostOfChosen:5310 · hyperPerChosenCost:5321 · equipChosenWeapon:5326 · attachGear:5351 · buzzRenda:5381 · upToTimes:5421 · magibomber:5431 · attachSelfToAttacker:5465 · lookAttachAura:5470 · grPerOtherAura:5506 · moveAura:5515 · grPerExcess:5522 · recastSelf:5527 · kirikoSpells:5540 · jojoMax:5580 · magiFight:5588 · auraFromGrave:5594 · blockedFoeDown:5600 · revealUntilDestroySmaller:5605 · tapManaQuake:5616 · revealFoePickBury:5640 · budgetPutFromManaGrave:5655 · revealAllRacePutOne:5679 · holdInHyperspatial:5704 · returnHeld:5709 · equipFromHyper:5717 · chooseRace:5743 · revealSpellsUnderSelf:5761 · castSpellUnderSelf:5773 · sabakiZ:5791 · tamaseedsBecomeCreatures:5797 · zeronLink:5800 · zeronBirth:5809 · zeroFoePower:5823 · civBury:5826 · buryOrdered:5851 · voidChoice:5866 · voidPut:5902 · crossSelf:5915 · mustAttackDestroy:5917 · underShield:5924 · crossToEvent:5942 · recross:5946 · yobinionFor:5961 · evolveOntoSelf:5972 · launcherE:5999 · lockAllBut:6030 · manual:6048 · extraTurn:6060 · foeTopCost:6067 · addRaceTurn:6076 · ifTopAll:6087 · flipAnyOwn:6094 · chosenOnTop:6105 · skipRestOfTurn:6110 · ownerTopOrBottom:6119 · chooseName:6132 · useOnce:6152 · zoneGate:6157 · dSwitchFlip:6159 · janken:6165 · evolvePerOwn:6204 · drawByIllustrator:6221 · putPerOwnCost:6235 · winGame:6244 · breakShields:6248 · selfAction:6251 · turnStatic:6315 · playFree:6344 · cancelAttack:6361 · flipSelf:6371 · destroyTopCard:6395 · skipBattle:6413 · swapHandMana:6416 · redrawHand:6428 · splitFate:6438 · castSelfTwin:6469 · castOwnTwin:6474 · atNextTurnStart:6493 · atTurnEnd:6494 · useAbilityOf:6498 · godLink:6543 · godUnlink:6558 · swapGraveMana:6576 · shieldForce:6585 · dynamo:6601 · shieldPlus:6612 · handPlay:6654 · revealTopUse:6690 · ninjaChange:6780 · payMana:6800 · nextUseDiscount:6812 · reorderGr:6815 · peekTopVivid:6828 · auraFromMana:6846 · gatherAuras:6860 · moveAuraToOtherGr:6861 · destroyHostAfterBlock:6881 · revealDistinctRaces:6890 · chooseUntap:6910 · countOlUse:6923 · grSummon:6931 · afterAttack:6942 · unlockHyper:6950 · drawWhenDestroyed:6955 · protectBelowChosen:6959 · ownerChoose:6966 · deckSpellDuel:6978 · stealSpells:7007 · noUntapWhileSource:7029 · pickEachCivFromGrave:7034 · revealMatching:7054 · doubleNextEnterTrigger:7077 · borrowAbilities:7080 · bottomThenEvolveSelf:7088 · skipNextUntap:7098 · shuffleElement:7105 · chooseNumber:7118 · numberFromChosen:7128 · lookAtHand:7133 · tapOrUntap:7138 · millFoeUntilCreature:7156 · civPick:7178 · echoFoeHand:7213 · popcorn:7243 · duelistLink:7268 · foeManaZero:7296 · breakAllButChosen:7299 · markLeaveIfAttacked:7305 · openToAttack:7308 · lockPair:7311 · bottomAndRevive:7318 · revealPerHit:7335 · holdTappedBySource:7342 · unblockedDynamoBreak:7345 · revealSpellToCast:7349 · foePicksMyHand:7366 · deckSameNameForChosen:7378 · colorlessExtraBreak:7383 · revealPick:7390 · handUnderCreature:7420 · formerAurasToHand:7434 · grPickSummon:7437 · formerUnderToHand:7456 · foeBuryFaceUp:7460 · putDragheartCreature:7479 · announce:7495 · loseGame:7498 · putSelfFromHand:7501 · fight:7504 · fightPair:7513 · gachinko:7550 · flipShieldFace:7578 · destroyAttackTarget:7584 · uncrossAll:7589 · millDestroyCheaper:7593 · crossFormerGears:7602 · askDiscardShield:7609 · swapBlocker:7618 · gearAndHost:7626 · forceBlock:7636 · conditional:7645 · chooseOne:7650 · lookAtTop:7684 · pickAttackTarget:7687 · redirectAttack:7703 · putSelfOnto:7718 · becomeChosen:7731 · lockAttackUpToChosenCost:7740 · enterFromGrave:7747 · castManaTwins:7750 · mekuraidDone:7786 · powerMod:7792 · grantKeyword:7815 · move:7841 · foeTappedToPile:7847 · millUntil:7853 · ownerSacrifice:7863 · bounce:7868 · toHand:7869 · shieldToHand:7870 · graveyardToHand:7871 · toMana:7872 · toGraveyard:7873 · toShield:7874 · toDeckBottom:7875 · toDeckTop:7876 · putIntoBattle:7877 · destroy:7879 · ignoreStayThisTurn:7889 · tap:7892 · untap:7898 · turnFaceDown:7905 · putSelfIntoBattle:7910 · warpSummon:7917 · shuffleDeck:7929 · graveToDeckBottom:7936 · keepOneEachToDeck:7959 · graveyardToDeck:8010 · refreshHandShields:8041 · selfUnder:8072 · underOrShieldPile:8085 · revealTopUseOr:8133 · peekTopUse:8150 · revealTopCard:8185 · playRevealed:8242 · soulRaid:8266 · removeOwnSeals:8268 · equipEvolveLink:8270 · awakenLink:8273 · shieldGamble:8276 · playFromHandFree:8296

### execMove
abyss:8469 · battle:8478 · under:8498 · deckTop:8501 · deckBottom:8513 · shieldTop:8515

### emit
CARD_DRAWN:9494 · CREATURE_SUMMONED:9500 · CREATURE_DESTROYED:9594 · CARD_MOVED:9643 · CREATURE_LEFT:9682 · ATTACK_DECLARED:9694 · CREATURE_TAPPED:9725 · SHIELD_LEFT:9740 · UNDER_LEFT:9755 · CARD_TARGETED:9762 · BLOCKED:9769 · BATTLE_WON:9783 · TURN_STARTED:9799 · TURN_ENDED:9802 · BROKE_SHIELDS:9805 · SHIELD_BROKEN:9813 · SHIELD_ADDED:9818 · CARD_DISCARDED:9825 · CARD_PLAYED:9852 · SPELL_CAST:9862

