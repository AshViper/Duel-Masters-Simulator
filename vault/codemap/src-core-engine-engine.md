---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10110行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L120 **export** interface `ApplyResult`
- L125 **export** fn `applyAction`
- L129 fn `applyOne`
- L144 **export** class `IllegalAction`
- L146 interface `Response`
- L217 **export** fn `describeTrigger`
- L227 **export** interface `PendingEffectItem`
- L239 **export** fn `pendingEffectList`
- L265 fn `civAssignable`
- L282 fn `bindSubjectFilters`
- L316 fn `bindCondition`
- L323 fn `bindEvent`
- L356 fn `bindChosen`
- L365 **export** class `Ctx`
- L10105 **export** fn `cancelableSource`

## メソッド

- L378 `handle`
- L503 `manualMoveByRule`
- L543 `manual`
- L551 `nextPhase`
- L558 `enterPhase`
- L564 `runPhase`
- L712 `turnSwitch`
- L769 `chargeMana`
- L782 `auraAttached`
- L792 `playCard`
- L906 `picksOwnShields`
- L912 `playAlt`
- L932 `payAlt`
- L1022 `battleBonus`
- L1041 `attack`
- L1079 `respond`
- L1102 `run`
- L1138 `insertFront`
- L1142 `flushTriggers`
- L1163 `faceDownUntapped`
- L1167 `offerHandTriggers`
- L1224 `pickManaToUntap`
- L1240 `gateCandidates`
- L1247 `gateReady`
- L1257 `fireZoneGates`
- L1273 `execZoneGate`
- L1316 `addTrigger`
- L1321 `execPickTrigger`
- L1347 `takeResponse`
- L1354 `holdDiscard`
- L1367 `noteUse`
- L1372 `effectTasks`
- L1377 `exec`
- L2920 `hasShieldTrigger`
- L2926 `execShieldTrigger`
- L2986 `spellTriggerGranted`
- L2993 `chosenCount`
- L3000 `conditionalTrigger`
- L3009 `execAttackSwap`
- L3093 `carryAttackCount`
- L3102 `stackFromBattle`
- L3133 `execCommandUnseal`
- L3190 `finalField`
- L3196 `sealsLocked`
- L3204 `sealCard`
- L3223 `afterSealRemoved`
- L3251 `crossGear`
- L3258 `godLinkHeads`
- L3275 `linkGod`
- L3286 `checkForcedAttack`
- L3292 `gearFromUnder`
- L3309 `godHead`
- L3313 `execLeave`
- L3797 `payCandidates`
- L3853 `execEffect`
- L7900 `useFree`
- L7947 `playFree`
- L7983 `becomeTopCreature`
- L8002 `execMove`
- L8141 `popTop`
- L8164 `faceUpShields`
- L8170 `removeFromShield`
- L8188 `placeOnShield`
- L8211 `putUnder`
- L8239 `deckLookReplaced`
- L8246 `underPlaced`
- L8252 `fireHyperspatialTriggers`
- L8267 `setTapped`
- L8276 `moveTo`
- L8286 `putEvolutionFree`
- L8333 `evolveTask`
- L8337 `putIntoBattle`
- L8359 `lookAtTop`
- L8515 `awakenLink`
- L8559 `equipEvolveLink`
- L8594 `unlink`
- L8616 `removeOwnSeals`
- L8651 `soulRaid`
- L8684 `withTargets`
- L8861 `abilityTasks`
- L8877 `fireElementEntered`
- L8887 `doublesLeave`
- L8894 `turnTriggers`
- L8903 `triggerFrom`
- L8972 `addSimultaneousSubject`
- L8984 `untapCreature`
- L9000 `graveWatchers`
- L9004 `awake`
- L9009 `triggerOthers`
- L9017 `whoMatches`
- L9022 `emit`
- L9412 `random`
- L9418 `shuffle`
- L9433 `topOfDeck`
- L9438 `draw`
- L9500 `deckToGrave`
- L9510 `shieldStays`
- L9514 `moveCard`
- L9810 `deckLockedBy`
- L9815 `checkStateBased`
- L9875 `gameOver`
- L9901 `sendUnderToDeckBottom`
- L9916 `avertLossFromHand`
- L9939 `avertLossDestroySelf`
- L9985 `avertLossDestroyOwn`
- L10031 `avertLossUnder`
- L10047 `avertLoss`
- L10091 `name`
- L10099 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:382 · CROSS:384 · HYPERIZE:397 · CANCEL_EFFECT:406 · CONCEDE:416 · MANUAL_MOVE:419 · MANUAL_TAP:430 · MANUAL_DRAW:435 · MANUAL_SHUFFLE:440 · MANUAL_POWER:445 · MANUAL_LOG:450 · NEXT_PHASE:460 · END_TURN:463 · CHARGE_MANA:466 · PLAY_CARD:468 · ATTACK:471 · TAP_ABILITY:473

### runPhase
start:571 · draw:657 · end:667

### exec
phase:1380 · elseMana:1384 · costPick:1394 · turnSwitch:1416 · effect:1420 · denyTriggers:1449 · confirmOptional:1469 · castSpell:1489 · spellToGrave:1591 · enterBattle:1778 · leave:2140 · commandUnseal:2143 · attackSwap:2146 · attackSwapOrder:2149 · pickTrigger:2162 · stepTrigger:2165 · abilityEnd:2190 · kirifudash:2193 · attackEnd:2209 · linkRelease:2252 · hyperize:2270 · blockStep:2291 · attackResolve:2321 · directAttack:2350 · battle:2356 · battleWon:2543 · beforeBreak:2547 · breakShields:2555 · shieldTrigger:2897 · orderShieldTriggers:2900

### execLeave
stay:3456 · effects:3458 · flipSource:3461 · foeBreaksShield:3467 · releaseCellToHyper:3471 · tapSource:3484 · tapSelf:3487 · millCheck:3490 · shedUnder:3502 · underToDeckBottom:3517 · gearBack:3527 · awakenSelf:3537 · unflip:3540 · shedTop:3554 · seal:3568 · escape:3577 · selfToMana:3587 · destroySelf:3590 · shieldToGrave:3593 · forbiddenCores:3608 · detachGear:3618 · faceUpShieldDown:3623 · faceUpShieldToGrave:3634 · avertCost:3652 · payCards:3685 · destroyOther:3722

### execEffect
draw:3863 · addManaFromDeck:3896 · addShieldFromDeck:3898 · choose:3906 · nextSummonDiscount:3911 · sealSelf:3922 · sealToDeckBottom:3925 · useTopIfNamed:3932 · grSideways:3947 · grTopToMana:3954 · drawPerManaCivThenBottom:3961 · drawExtra:3969 · peekTopPlay:3972 · manaThenReveal:3984 · gStrikeUsed:4001 · kingCombine:4004 · gachinkoPlay:4016 · twinSpellsThenEnter:4038 · swapElementMana:4060 · markUsed:4087 · deckTopTo:4092 · revealUntilSameCost:4165 · discardRandom:4187 · discardSwap:4226 · faceDownShieldCards:4252 · topTwoAsShield:4262 · fightEach:4277 · payTopCard:4288 · paidSummon:4319 · searchEvolveOntoSource:4374 · revealTopMulticolor:4394 · kingSpellDone:4401 · destroyDuplicates:4405 · seal:4423 · repeatSummonTriggers:4427 · parityLock:4434 · stackTwo:4444 · linkGods:4466 · lockSpellCost:4490 · gachinkoRepeat:4500 · revealDistinctTypes:4528 · markUsed:4549 · lockSpellCiv:4552 · graveAuraByDestroyedCost:4569 · grTopToBottom:4586 · untapFormerUnder:4598 · underRandomToGrave:4602 · discardUnder:4616 · optional:4677 · opponentMay:4687 · sBack:4691 · ifChosen:4702 · repeat:4707 · chooseDest:4736 · revealTopAll:4756 · revealUntil:4783 · revealPairByDiscard:4846 · returnThisSpell:4856 · soulRelease:4859 · winIfLastUnder:4877 · extraTurnPerTop:4885 · moveUnderMany:4892 · revealTopLure:4928 · markCreature:4956 · swapShieldDeckTop:4960 · splitPiles:4987 · raceTopThree:5011 · tuckUnder:5041 · flipAll:5058 · flipChosenPsychic:5069 · lockCostOfChosen:5084 · hyperPerChosenCost:5095 · equipChosenWeapon:5100 · attachGear:5125 · buzzRenda:5155 · upToTimes:5195 · magibomber:5205 · attachSelfToAttacker:5239 · lookAttachAura:5244 · grPerOtherAura:5280 · moveAura:5289 · grPerExcess:5295 · recastSelf:5300 · kirikoSpells:5313 · jojoMax:5353 · magiFight:5361 · auraFromGrave:5367 · blockedFoeDown:5373 · revealUntilDestroySmaller:5378 · tapManaQuake:5389 · revealFoePickBury:5413 · budgetPutFromManaGrave:5428 · revealAllRacePutOne:5452 · holdInHyperspatial:5477 · returnHeld:5482 · equipFromHyper:5490 · chooseRace:5516 · revealSpellsUnderSelf:5534 · castSpellUnderSelf:5546 · sabakiZ:5564 · tamaseedsBecomeCreatures:5570 · zeronLink:5573 · zeronBirth:5582 · zeroFoePower:5596 · civBury:5599 · buryOrdered:5624 · voidChoice:5639 · voidPut:5675 · crossSelf:5688 · mustAttackDestroy:5690 · underShield:5697 · crossToEvent:5715 · recross:5719 · yobinionFor:5734 · evolveOntoSelf:5745 · launcherE:5772 · lockAllBut:5797 · manual:5815 · extraTurn:5827 · skipRestOfTurn:5832 · ownerTopOrBottom:5841 · chooseName:5854 · useOnce:5874 · zoneGate:5879 · dSwitchFlip:5881 · putPerOwnCost:5887 · winGame:5896 · breakShields:5900 · selfAction:5903 · turnStatic:5967 · playFree:5995 · cancelAttack:6012 · flipSelf:6019 · destroyTopCard:6043 · skipBattle:6061 · swapHandMana:6064 · redrawHand:6076 · splitFate:6086 · castSelfTwin:6117 · castOwnTwin:6122 · atNextTurnStart:6141 · atTurnEnd:6142 · useAbilityOf:6146 · godLink:6191 · godUnlink:6206 · swapGraveMana:6224 · shieldForce:6233 · dynamo:6249 · shieldPlus:6260 · handPlay:6302 · revealTopUse:6338 · ninjaChange:6428 · payMana:6448 · nextUseDiscount:6460 · reorderGr:6463 · peekTopVivid:6476 · auraFromMana:6494 · gatherAuras:6508 · moveAuraToOtherGr:6509 · destroyHostAfterBlock:6529 · revealDistinctRaces:6538 · chooseUntap:6558 · countOlUse:6571 · grSummon:6579 · afterAttack:6590 · unlockHyper:6598 · drawWhenDestroyed:6603 · protectBelowChosen:6607 · ownerChoose:6614 · deckSpellDuel:6626 · stealSpells:6655 · noUntapWhileSource:6677 · pickEachCivFromGrave:6682 · revealMatching:6702 · doubleNextEnterTrigger:6725 · borrowAbilities:6728 · bottomThenEvolveSelf:6736 · skipNextUntap:6746 · shuffleElement:6753 · chooseNumber:6766 · numberFromChosen:6776 · lookAtHand:6781 · tapOrUntap:6786 · millFoeUntilCreature:6804 · civPick:6826 · echoFoeHand:6861 · popcorn:6891 · duelistLink:6916 · foeManaZero:6944 · breakAllButChosen:6947 · markLeaveIfAttacked:6953 · bottomAndRevive:6956 · revealPerHit:6973 · holdTappedBySource:6980 · unblockedDynamoBreak:6983 · revealSpellToCast:6987 · foePicksMyHand:7004 · deckSameNameForChosen:7016 · colorlessExtraBreak:7021 · revealPick:7028 · handUnderCreature:7057 · formerAurasToHand:7071 · grPickSummon:7074 · formerUnderToHand:7093 · foeBuryFaceUp:7096 · putDragheartCreature:7115 · announce:7131 · loseGame:7134 · putSelfFromHand:7137 · fight:7140 · fightPair:7149 · gachinko:7186 · flipShieldFace:7213 · forceBlock:7219 · conditional:7228 · chooseOne:7233 · lookAtTop:7267 · pickAttackTarget:7270 · redirectAttack:7286 · putSelfOnto:7301 · becomeChosen:7314 · lockAttackUpToChosenCost:7323 · enterFromGrave:7330 · castManaTwins:7333 · mekuraidDone:7369 · powerMod:7375 · grantKeyword:7398 · move:7421 · foeTappedToPile:7427 · millUntil:7433 · ownerSacrifice:7443 · bounce:7448 · toHand:7449 · shieldToHand:7450 · graveyardToHand:7451 · toMana:7452 · toGraveyard:7453 · toShield:7454 · toDeckBottom:7455 · toDeckTop:7456 · putIntoBattle:7457 · destroy:7459 · ignoreStayThisTurn:7467 · tap:7470 · untap:7476 · turnFaceDown:7483 · putSelfIntoBattle:7488 · warpSummon:7495 · shuffleDeck:7507 · graveToDeckBottom:7514 · keepOneEachToDeck:7537 · graveyardToDeck:7588 · refreshHandShields:7619 · selfUnder:7650 · underOrShieldPile:7663 · revealTopUseOr:7711 · peekTopUse:7728 · revealTopCard:7763 · playRevealed:7820 · soulRaid:7844 · removeOwnSeals:7846 · equipEvolveLink:7848 · awakenLink:7851 · shieldGamble:7854 · playFromHandFree:7874

### execMove
abyss:8047 · battle:8056 · under:8076 · deckTop:8079 · deckBottom:8091 · shieldTop:8093

### emit
CARD_DRAWN:9028 · CREATURE_SUMMONED:9034 · CREATURE_DESTROYED:9128 · CARD_MOVED:9177 · CREATURE_LEFT:9216 · ATTACK_DECLARED:9228 · CREATURE_TAPPED:9259 · SHIELD_LEFT:9273 · UNDER_LEFT:9288 · CARD_TARGETED:9295 · BLOCKED:9302 · BATTLE_WON:9316 · TURN_STARTED:9332 · TURN_ENDED:9335 · BROKE_SHIELDS:9338 · SHIELD_BROKEN:9346 · SHIELD_ADDED:9351 · CARD_DISCARDED:9358 · CARD_PLAYED:9385 · SPELL_CAST:9395

