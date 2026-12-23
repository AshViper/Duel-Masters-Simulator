---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10562行）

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
- L10557 **export** fn `cancelableSource`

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
- L8291 `useFree`
- L8338 `playFree`
- L8374 `becomeTopCreature`
- L8393 `execMove`
- L8535 `popTop`
- L8558 `faceUpShields`
- L8564 `removeFromShield`
- L8582 `placeOnShield`
- L8605 `putUnder`
- L8633 `deckLookReplaced`
- L8640 `underPlaced`
- L8646 `fireHyperspatialTriggers`
- L8661 `setTapped`
- L8670 `moveTo`
- L8680 `putEvolutionFree`
- L8727 `evolveTask`
- L8731 `putIntoBattle`
- L8753 `lookAtTop`
- L8912 `awakenLink`
- L8956 `equipEvolveLink`
- L8991 `unlink`
- L9013 `removeOwnSeals`
- L9048 `soulRaid`
- L9081 `stacked`
- L9089 `withTargets`
- L9281 `abilityTasks`
- L9297 `fireElementEntered`
- L9307 `doublesLeave`
- L9314 `turnTriggers`
- L9324 `superTriggerLocked`
- L9328 `triggerFrom`
- L9398 `addSimultaneousSubject`
- L9410 `untapCreature`
- L9426 `graveWatchers`
- L9430 `awake`
- L9435 `triggerOthers`
- L9443 `whoMatches`
- L9448 `emit`
- L9839 `random`
- L9845 `shuffle`
- L9860 `topOfDeck`
- L9865 `draw`
- L9927 `deckToGrave`
- L9937 `shieldStays`
- L9941 `moveCard`
- L10248 `deckLockedBy`
- L10253 `checkStateBased`
- L10318 `gameOver`
- L10344 `sendUnderToDeckBottom`
- L10359 `avertLossFromHand`
- L10382 `avertLossDestroySelf`
- L10437 `avertLossDestroyOwn`
- L10483 `avertLossUnder`
- L10499 `avertLoss`
- L10543 `name`
- L10551 `log`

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
draw:3973 · addManaFromDeck:4006 · addShieldFromDeck:4008 · choose:4016 · nextSummonDiscount:4021 · sealSelf:4032 · sealToDeckBottom:4035 · useTopIfNamed:4042 · eachChosen:4057 · openPack:4064 · swapShieldsDeck:4095 · castleToHand:4112 · enterOnCards:4127 · grSideways:4142 · grTopToMana:4149 · drawPerManaCivThenBottom:4156 · drawExtra:4164 · peekTopPlay:4167 · manaThenReveal:4179 · gStrikeUsed:4196 · kingCombine:4199 · gachinkoPlay:4211 · twinSpellsThenEnter:4233 · swapElementMana:4255 · markUsed:4282 · deckTopTo:4287 · revealUntilSameCost:4360 · discardRandom:4382 · discardSwap:4421 · faceDownShieldCards:4447 · topTwoAsShield:4457 · fightEach:4472 · payTopCard:4483 · paidSummon:4514 · searchEvolveOntoSource:4569 · revealTopMulticolor:4589 · kingSpellDone:4596 · destroyDuplicates:4600 · seal:4618 · repeatSummonTriggers:4622 · parityLock:4629 · stackTwo:4639 · linkGods:4661 · lockSpellCost:4685 · gachinkoRepeat:4695 · revealDistinctTypes:4727 · markUsed:4748 · lockSpellCiv:4751 · graveAuraByDestroyedCost:4768 · grTopToBottom:4785 · untapFormerUnder:4797 · underRandomToGrave:4801 · discardUnder:4815 · optional:4881 · opponentMay:4891 · sBack:4895 · ifChosen:4906 · repeat:4911 · chooseDest:4942 · revealTopAll:4962 · revealUntil:4989 · revealPairByDiscard:5052 · returnThisSpell:5062 · soulRelease:5065 · winIfLastUnder:5083 · extraTurnPerTop:5091 · moveUnderMany:5098 · revealTopLure:5134 · markCreature:5162 · swapShieldDeckTop:5166 · splitPiles:5193 · raceTopThree:5217 · tuckUnder:5247 · flipAll:5264 · flipChosenPsychic:5275 · lockCostOfChosen:5290 · hyperPerChosenCost:5301 · equipChosenWeapon:5306 · attachGear:5331 · buzzRenda:5361 · upToTimes:5401 · magibomber:5411 · attachSelfToAttacker:5445 · lookAttachAura:5450 · grPerOtherAura:5486 · moveAura:5495 · grPerExcess:5501 · recastSelf:5506 · kirikoSpells:5519 · jojoMax:5559 · magiFight:5567 · auraFromGrave:5573 · blockedFoeDown:5579 · revealUntilDestroySmaller:5584 · tapManaQuake:5595 · revealFoePickBury:5619 · budgetPutFromManaGrave:5634 · revealAllRacePutOne:5658 · holdInHyperspatial:5683 · returnHeld:5688 · equipFromHyper:5696 · chooseRace:5722 · revealSpellsUnderSelf:5740 · castSpellUnderSelf:5752 · sabakiZ:5770 · tamaseedsBecomeCreatures:5776 · zeronLink:5779 · zeronBirth:5788 · zeroFoePower:5802 · civBury:5805 · buryOrdered:5830 · voidChoice:5845 · voidPut:5881 · crossSelf:5894 · mustAttackDestroy:5896 · underShield:5903 · crossToEvent:5921 · recross:5925 · yobinionFor:5940 · evolveOntoSelf:5951 · launcherE:5978 · lockAllBut:6009 · manual:6027 · extraTurn:6039 · foeTopCost:6046 · addRaceTurn:6055 · ifTopAll:6066 · flipAnyOwn:6073 · chosenOnTop:6084 · skipRestOfTurn:6089 · ownerTopOrBottom:6098 · chooseName:6111 · useOnce:6131 · zoneGate:6136 · dSwitchFlip:6138 · janken:6144 · evolvePerOwn:6183 · drawByIllustrator:6200 · putPerOwnCost:6214 · winGame:6223 · breakShields:6227 · selfAction:6230 · turnStatic:6294 · playFree:6323 · cancelAttack:6340 · flipSelf:6350 · destroyTopCard:6374 · skipBattle:6392 · swapHandMana:6395 · redrawHand:6407 · splitFate:6417 · castSelfTwin:6448 · castOwnTwin:6453 · atNextTurnStart:6472 · atTurnEnd:6473 · useAbilityOf:6477 · godLink:6522 · godUnlink:6537 · swapGraveMana:6555 · shieldForce:6564 · dynamo:6580 · shieldPlus:6591 · handPlay:6633 · revealTopUse:6669 · ninjaChange:6759 · payMana:6779 · nextUseDiscount:6791 · reorderGr:6794 · peekTopVivid:6807 · auraFromMana:6825 · gatherAuras:6839 · moveAuraToOtherGr:6840 · destroyHostAfterBlock:6860 · revealDistinctRaces:6869 · chooseUntap:6889 · countOlUse:6902 · grSummon:6910 · afterAttack:6921 · unlockHyper:6929 · drawWhenDestroyed:6934 · protectBelowChosen:6938 · ownerChoose:6945 · deckSpellDuel:6957 · stealSpells:6986 · noUntapWhileSource:7008 · pickEachCivFromGrave:7013 · revealMatching:7033 · doubleNextEnterTrigger:7056 · borrowAbilities:7059 · bottomThenEvolveSelf:7067 · skipNextUntap:7077 · shuffleElement:7084 · chooseNumber:7097 · numberFromChosen:7107 · lookAtHand:7112 · tapOrUntap:7117 · millFoeUntilCreature:7135 · civPick:7157 · echoFoeHand:7192 · popcorn:7222 · duelistLink:7247 · foeManaZero:7275 · breakAllButChosen:7278 · markLeaveIfAttacked:7284 · bottomAndRevive:7287 · revealPerHit:7304 · holdTappedBySource:7311 · unblockedDynamoBreak:7314 · revealSpellToCast:7318 · foePicksMyHand:7335 · deckSameNameForChosen:7347 · colorlessExtraBreak:7352 · revealPick:7359 · handUnderCreature:7389 · formerAurasToHand:7403 · grPickSummon:7406 · formerUnderToHand:7425 · foeBuryFaceUp:7429 · putDragheartCreature:7448 · announce:7464 · loseGame:7467 · putSelfFromHand:7470 · fight:7473 · fightPair:7482 · gachinko:7519 · flipShieldFace:7547 · destroyAttackTarget:7553 · uncrossAll:7558 · millDestroyCheaper:7562 · crossFormerGears:7571 · askDiscardShield:7578 · swapBlocker:7587 · gearAndHost:7595 · forceBlock:7605 · conditional:7614 · chooseOne:7619 · lookAtTop:7653 · pickAttackTarget:7656 · redirectAttack:7672 · putSelfOnto:7687 · becomeChosen:7700 · lockAttackUpToChosenCost:7709 · enterFromGrave:7716 · castManaTwins:7719 · mekuraidDone:7755 · powerMod:7761 · grantKeyword:7784 · move:7810 · foeTappedToPile:7816 · millUntil:7822 · ownerSacrifice:7832 · bounce:7837 · toHand:7838 · shieldToHand:7839 · graveyardToHand:7840 · toMana:7841 · toGraveyard:7842 · toShield:7843 · toDeckBottom:7844 · toDeckTop:7845 · putIntoBattle:7846 · destroy:7848 · ignoreStayThisTurn:7858 · tap:7861 · untap:7867 · turnFaceDown:7874 · putSelfIntoBattle:7879 · warpSummon:7886 · shuffleDeck:7898 · graveToDeckBottom:7905 · keepOneEachToDeck:7928 · graveyardToDeck:7979 · refreshHandShields:8010 · selfUnder:8041 · underOrShieldPile:8054 · revealTopUseOr:8102 · peekTopUse:8119 · revealTopCard:8154 · playRevealed:8211 · soulRaid:8235 · removeOwnSeals:8237 · equipEvolveLink:8239 · awakenLink:8242 · shieldGamble:8245 · playFromHandFree:8265

### execMove
abyss:8438 · battle:8447 · under:8467 · deckTop:8470 · deckBottom:8482 · shieldTop:8484

### emit
CARD_DRAWN:9454 · CREATURE_SUMMONED:9460 · CREATURE_DESTROYED:9554 · CARD_MOVED:9603 · CREATURE_LEFT:9642 · ATTACK_DECLARED:9654 · CREATURE_TAPPED:9685 · SHIELD_LEFT:9700 · UNDER_LEFT:9715 · CARD_TARGETED:9722 · BLOCKED:9729 · BATTLE_WON:9743 · TURN_STARTED:9759 · TURN_ENDED:9762 · BROKE_SHIELDS:9765 · SHIELD_BROKEN:9773 · SHIELD_ADDED:9778 · CARD_DISCARDED:9785 · CARD_PLAYED:9812 · SPELL_CAST:9822

