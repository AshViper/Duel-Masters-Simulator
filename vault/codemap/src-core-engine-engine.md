---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10561行）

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
- L360 fn `bindChosen`
- L369 **export** class `Ctx`
- L10556 **export** fn `cancelableSource`

## メソッド

- L382 `handle`
- L507 `manualMoveByRule`
- L547 `manual`
- L555 `nextPhase`
- L562 `enterPhase`
- L568 `runPhase`
- L717 `turnSwitch`
- L775 `chargeMana`
- L788 `auraAttached`
- L798 `playCard`
- L912 `picksOwnShields`
- L918 `playAlt`
- L938 `payAlt`
- L1028 `battleBonus`
- L1047 `attack`
- L1085 `respond`
- L1108 `run`
- L1144 `insertFront`
- L1148 `flushTriggers`
- L1169 `faceDownUntapped`
- L1173 `offerHandTriggers`
- L1230 `pickManaToUntap`
- L1246 `gateCandidates`
- L1253 `gateReady`
- L1263 `fireZoneGates`
- L1279 `execZoneGate`
- L1322 `addTrigger`
- L1327 `execPickTrigger`
- L1353 `takeResponse`
- L1360 `holdDiscard`
- L1373 `noteUse`
- L1378 `effectTasks`
- L1383 `exec`
- L2993 `hasShieldTrigger`
- L2999 `execShieldTrigger`
- L3059 `spellTriggerGranted`
- L3066 `chosenCount`
- L3073 `conditionalTrigger`
- L3082 `execAttackSwap`
- L3166 `carryAttackCount`
- L3175 `stackFromBattle`
- L3206 `execCommandUnseal`
- L3263 `finalField`
- L3269 `sealsLocked`
- L3278 `sealCard`
- L3297 `afterSealRemoved`
- L3325 `crossGear`
- L3332 `godLinkHeads`
- L3349 `linkGod`
- L3360 `checkForcedAttack`
- L3366 `gearFromUnder`
- L3383 `godHead`
- L3387 `execLeave`
- L3899 `payCandidates`
- L3957 `discardingPlayer`
- L3963 `execEffect`
- L8290 `useFree`
- L8337 `playFree`
- L8373 `becomeTopCreature`
- L8392 `execMove`
- L8534 `popTop`
- L8557 `faceUpShields`
- L8563 `removeFromShield`
- L8581 `placeOnShield`
- L8604 `putUnder`
- L8632 `deckLookReplaced`
- L8639 `underPlaced`
- L8645 `fireHyperspatialTriggers`
- L8660 `setTapped`
- L8669 `moveTo`
- L8679 `putEvolutionFree`
- L8726 `evolveTask`
- L8730 `putIntoBattle`
- L8752 `lookAtTop`
- L8911 `awakenLink`
- L8955 `equipEvolveLink`
- L8990 `unlink`
- L9012 `removeOwnSeals`
- L9047 `soulRaid`
- L9080 `stacked`
- L9088 `withTargets`
- L9280 `abilityTasks`
- L9296 `fireElementEntered`
- L9306 `doublesLeave`
- L9313 `turnTriggers`
- L9323 `superTriggerLocked`
- L9327 `triggerFrom`
- L9397 `addSimultaneousSubject`
- L9409 `untapCreature`
- L9425 `graveWatchers`
- L9429 `awake`
- L9434 `triggerOthers`
- L9442 `whoMatches`
- L9447 `emit`
- L9838 `random`
- L9844 `shuffle`
- L9859 `topOfDeck`
- L9864 `draw`
- L9926 `deckToGrave`
- L9936 `shieldStays`
- L9940 `moveCard`
- L10247 `deckLockedBy`
- L10252 `checkStateBased`
- L10317 `gameOver`
- L10343 `sendUnderToDeckBottom`
- L10358 `avertLossFromHand`
- L10381 `avertLossDestroySelf`
- L10436 `avertLossDestroyOwn`
- L10482 `avertLossUnder`
- L10498 `avertLoss`
- L10542 `name`
- L10550 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:386 · CROSS:388 · HYPERIZE:401 · CANCEL_EFFECT:410 · CONCEDE:420 · MANUAL_MOVE:423 · MANUAL_TAP:434 · MANUAL_DRAW:439 · MANUAL_SHUFFLE:444 · MANUAL_POWER:449 · MANUAL_LOG:454 · NEXT_PHASE:464 · END_TURN:467 · CHARGE_MANA:470 · PLAY_CARD:472 · ATTACK:475 · TAP_ABILITY:477

### runPhase
start:575 · draw:662 · end:672

### exec
phase:1386 · elseMana:1390 · costPick:1400 · turnSwitch:1422 · effect:1426 · denyTriggers:1463 · confirmOptional:1483 · castSpell:1503 · spellToGrave:1621 · enterBattle:1809 · leave:2185 · commandUnseal:2188 · attackSwap:2191 · attackSwapOrder:2194 · pickTrigger:2207 · stepTrigger:2210 · abilityEnd:2235 · kirifudash:2238 · attackEnd:2254 · linkRelease:2297 · hyperize:2315 · blockStep:2336 · attackResolve:2367 · directAttack:2396 · battle:2402 · battleWon:2609 · beforeBreak:2613 · breakShields:2621 · shieldTrigger:2970 · orderShieldTriggers:2973

### execLeave
stay:3530 · foeTopParity:3533 · effects:3551 · flipSource:3554 · foeBreaksShield:3560 · releaseCellToHyper:3564 · tapSource:3577 · tapSelf:3580 · millCheck:3583 · shedUnder:3595 · underToDeckBottom:3610 · gearBack:3620 · awakenSelf:3630 · unflip:3633 · shedTop:3647 · seal:3661 · escape:3670 · selfToMana:3680 · destroySelf:3683 · shieldToGrave:3686 · forbiddenCores:3701 · detachGear:3711 · faceUpShieldDown:3716 · faceUpShieldToGrave:3727 · avertCost:3745 · payCards:3778 · destroyOther:3817

### execEffect
draw:3973 · addManaFromDeck:4006 · addShieldFromDeck:4008 · choose:4016 · nextSummonDiscount:4021 · sealSelf:4032 · sealToDeckBottom:4035 · useTopIfNamed:4042 · eachChosen:4057 · openPack:4064 · swapShieldsDeck:4095 · castleToHand:4112 · enterOnCards:4127 · grSideways:4142 · grTopToMana:4149 · drawPerManaCivThenBottom:4156 · drawExtra:4164 · peekTopPlay:4167 · manaThenReveal:4179 · gStrikeUsed:4196 · kingCombine:4199 · gachinkoPlay:4211 · twinSpellsThenEnter:4233 · swapElementMana:4255 · markUsed:4282 · deckTopTo:4287 · revealUntilSameCost:4360 · discardRandom:4382 · discardSwap:4421 · faceDownShieldCards:4447 · topTwoAsShield:4457 · fightEach:4472 · payTopCard:4483 · paidSummon:4514 · searchEvolveOntoSource:4569 · revealTopMulticolor:4589 · kingSpellDone:4596 · destroyDuplicates:4600 · seal:4618 · repeatSummonTriggers:4622 · parityLock:4629 · stackTwo:4639 · linkGods:4661 · lockSpellCost:4685 · gachinkoRepeat:4695 · revealDistinctTypes:4727 · markUsed:4748 · lockSpellCiv:4751 · graveAuraByDestroyedCost:4768 · grTopToBottom:4785 · untapFormerUnder:4797 · underRandomToGrave:4801 · discardUnder:4815 · optional:4881 · opponentMay:4891 · sBack:4895 · ifChosen:4906 · repeat:4911 · chooseDest:4942 · revealTopAll:4962 · revealUntil:4989 · revealPairByDiscard:5052 · returnThisSpell:5062 · soulRelease:5065 · winIfLastUnder:5083 · extraTurnPerTop:5091 · moveUnderMany:5098 · revealTopLure:5134 · markCreature:5162 · swapShieldDeckTop:5166 · splitPiles:5193 · raceTopThree:5217 · tuckUnder:5247 · flipAll:5264 · flipChosenPsychic:5275 · lockCostOfChosen:5290 · hyperPerChosenCost:5301 · equipChosenWeapon:5306 · attachGear:5331 · buzzRenda:5361 · upToTimes:5401 · magibomber:5411 · attachSelfToAttacker:5445 · lookAttachAura:5450 · grPerOtherAura:5486 · moveAura:5495 · grPerExcess:5501 · recastSelf:5506 · kirikoSpells:5519 · jojoMax:5559 · magiFight:5567 · auraFromGrave:5573 · blockedFoeDown:5579 · revealUntilDestroySmaller:5584 · tapManaQuake:5595 · revealFoePickBury:5619 · budgetPutFromManaGrave:5634 · revealAllRacePutOne:5658 · holdInHyperspatial:5683 · returnHeld:5688 · equipFromHyper:5696 · chooseRace:5722 · revealSpellsUnderSelf:5740 · castSpellUnderSelf:5752 · sabakiZ:5770 · tamaseedsBecomeCreatures:5776 · zeronLink:5779 · zeronBirth:5788 · zeroFoePower:5802 · civBury:5805 · buryOrdered:5830 · voidChoice:5845 · voidPut:5881 · crossSelf:5894 · mustAttackDestroy:5896 · underShield:5903 · crossToEvent:5921 · recross:5925 · yobinionFor:5940 · evolveOntoSelf:5951 · launcherE:5978 · lockAllBut:6009 · manual:6027 · extraTurn:6039 · foeTopCost:6046 · addRaceTurn:6055 · ifTopAll:6066 · flipAnyOwn:6072 · chosenOnTop:6083 · skipRestOfTurn:6088 · ownerTopOrBottom:6097 · chooseName:6110 · useOnce:6130 · zoneGate:6135 · dSwitchFlip:6137 · janken:6143 · evolvePerOwn:6182 · drawByIllustrator:6199 · putPerOwnCost:6213 · winGame:6222 · breakShields:6226 · selfAction:6229 · turnStatic:6293 · playFree:6322 · cancelAttack:6339 · flipSelf:6349 · destroyTopCard:6373 · skipBattle:6391 · swapHandMana:6394 · redrawHand:6406 · splitFate:6416 · castSelfTwin:6447 · castOwnTwin:6452 · atNextTurnStart:6471 · atTurnEnd:6472 · useAbilityOf:6476 · godLink:6521 · godUnlink:6536 · swapGraveMana:6554 · shieldForce:6563 · dynamo:6579 · shieldPlus:6590 · handPlay:6632 · revealTopUse:6668 · ninjaChange:6758 · payMana:6778 · nextUseDiscount:6790 · reorderGr:6793 · peekTopVivid:6806 · auraFromMana:6824 · gatherAuras:6838 · moveAuraToOtherGr:6839 · destroyHostAfterBlock:6859 · revealDistinctRaces:6868 · chooseUntap:6888 · countOlUse:6901 · grSummon:6909 · afterAttack:6920 · unlockHyper:6928 · drawWhenDestroyed:6933 · protectBelowChosen:6937 · ownerChoose:6944 · deckSpellDuel:6956 · stealSpells:6985 · noUntapWhileSource:7007 · pickEachCivFromGrave:7012 · revealMatching:7032 · doubleNextEnterTrigger:7055 · borrowAbilities:7058 · bottomThenEvolveSelf:7066 · skipNextUntap:7076 · shuffleElement:7083 · chooseNumber:7096 · numberFromChosen:7106 · lookAtHand:7111 · tapOrUntap:7116 · millFoeUntilCreature:7134 · civPick:7156 · echoFoeHand:7191 · popcorn:7221 · duelistLink:7246 · foeManaZero:7274 · breakAllButChosen:7277 · markLeaveIfAttacked:7283 · bottomAndRevive:7286 · revealPerHit:7303 · holdTappedBySource:7310 · unblockedDynamoBreak:7313 · revealSpellToCast:7317 · foePicksMyHand:7334 · deckSameNameForChosen:7346 · colorlessExtraBreak:7351 · revealPick:7358 · handUnderCreature:7388 · formerAurasToHand:7402 · grPickSummon:7405 · formerUnderToHand:7424 · foeBuryFaceUp:7428 · putDragheartCreature:7447 · announce:7463 · loseGame:7466 · putSelfFromHand:7469 · fight:7472 · fightPair:7481 · gachinko:7518 · flipShieldFace:7546 · destroyAttackTarget:7552 · uncrossAll:7557 · millDestroyCheaper:7561 · crossFormerGears:7570 · askDiscardShield:7577 · swapBlocker:7586 · gearAndHost:7594 · forceBlock:7604 · conditional:7613 · chooseOne:7618 · lookAtTop:7652 · pickAttackTarget:7655 · redirectAttack:7671 · putSelfOnto:7686 · becomeChosen:7699 · lockAttackUpToChosenCost:7708 · enterFromGrave:7715 · castManaTwins:7718 · mekuraidDone:7754 · powerMod:7760 · grantKeyword:7783 · move:7809 · foeTappedToPile:7815 · millUntil:7821 · ownerSacrifice:7831 · bounce:7836 · toHand:7837 · shieldToHand:7838 · graveyardToHand:7839 · toMana:7840 · toGraveyard:7841 · toShield:7842 · toDeckBottom:7843 · toDeckTop:7844 · putIntoBattle:7845 · destroy:7847 · ignoreStayThisTurn:7857 · tap:7860 · untap:7866 · turnFaceDown:7873 · putSelfIntoBattle:7878 · warpSummon:7885 · shuffleDeck:7897 · graveToDeckBottom:7904 · keepOneEachToDeck:7927 · graveyardToDeck:7978 · refreshHandShields:8009 · selfUnder:8040 · underOrShieldPile:8053 · revealTopUseOr:8101 · peekTopUse:8118 · revealTopCard:8153 · playRevealed:8210 · soulRaid:8234 · removeOwnSeals:8236 · equipEvolveLink:8238 · awakenLink:8241 · shieldGamble:8244 · playFromHandFree:8264

### execMove
abyss:8437 · battle:8446 · under:8466 · deckTop:8469 · deckBottom:8481 · shieldTop:8483

### emit
CARD_DRAWN:9453 · CREATURE_SUMMONED:9459 · CREATURE_DESTROYED:9553 · CARD_MOVED:9602 · CREATURE_LEFT:9641 · ATTACK_DECLARED:9653 · CREATURE_TAPPED:9684 · SHIELD_LEFT:9699 · UNDER_LEFT:9714 · CARD_TARGETED:9721 · BLOCKED:9728 · BATTLE_WON:9742 · TURN_STARTED:9758 · TURN_ENDED:9761 · BROKE_SHIELDS:9764 · SHIELD_BROKEN:9772 · SHIELD_ADDED:9777 · CARD_DISCARDED:9784 · CARD_PLAYED:9811 · SPELL_CAST:9821

