---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10086行）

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
- L10081 **export** fn `cancelableSource`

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
- L2917 `hasShieldTrigger`
- L2923 `execShieldTrigger`
- L2983 `spellTriggerGranted`
- L2990 `chosenCount`
- L2997 `conditionalTrigger`
- L3006 `execAttackSwap`
- L3090 `carryAttackCount`
- L3099 `stackFromBattle`
- L3130 `execCommandUnseal`
- L3187 `finalField`
- L3193 `sealsLocked`
- L3201 `sealCard`
- L3220 `afterSealRemoved`
- L3248 `crossGear`
- L3255 `godLinkHeads`
- L3272 `linkGod`
- L3283 `checkForcedAttack`
- L3289 `gearFromUnder`
- L3306 `godHead`
- L3310 `execLeave`
- L3794 `payCandidates`
- L3850 `execEffect`
- L7883 `useFree`
- L7930 `playFree`
- L7966 `becomeTopCreature`
- L7985 `execMove`
- L8124 `popTop`
- L8147 `faceUpShields`
- L8153 `removeFromShield`
- L8171 `placeOnShield`
- L8194 `putUnder`
- L8222 `deckLookReplaced`
- L8229 `underPlaced`
- L8235 `fireHyperspatialTriggers`
- L8250 `setTapped`
- L8259 `moveTo`
- L8269 `putEvolutionFree`
- L8316 `evolveTask`
- L8320 `putIntoBattle`
- L8342 `lookAtTop`
- L8498 `awakenLink`
- L8542 `equipEvolveLink`
- L8577 `unlink`
- L8599 `removeOwnSeals`
- L8634 `soulRaid`
- L8667 `withTargets`
- L8844 `abilityTasks`
- L8860 `fireElementEntered`
- L8870 `doublesLeave`
- L8877 `turnTriggers`
- L8886 `triggerFrom`
- L8955 `addSimultaneousSubject`
- L8967 `untapCreature`
- L8983 `graveWatchers`
- L8987 `awake`
- L8992 `triggerOthers`
- L9000 `whoMatches`
- L9005 `emit`
- L9388 `random`
- L9394 `shuffle`
- L9409 `topOfDeck`
- L9414 `draw`
- L9476 `deckToGrave`
- L9486 `shieldStays`
- L9490 `moveCard`
- L9786 `deckLockedBy`
- L9791 `checkStateBased`
- L9851 `gameOver`
- L9877 `sendUnderToDeckBottom`
- L9892 `avertLossFromHand`
- L9915 `avertLossDestroySelf`
- L9961 `avertLossDestroyOwn`
- L10007 `avertLossUnder`
- L10023 `avertLoss`
- L10067 `name`
- L10075 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:382 · CROSS:384 · HYPERIZE:397 · CANCEL_EFFECT:406 · CONCEDE:416 · MANUAL_MOVE:419 · MANUAL_TAP:430 · MANUAL_DRAW:435 · MANUAL_SHUFFLE:440 · MANUAL_POWER:445 · MANUAL_LOG:450 · NEXT_PHASE:460 · END_TURN:463 · CHARGE_MANA:466 · PLAY_CARD:468 · ATTACK:471 · TAP_ABILITY:473

### runPhase
start:571 · draw:657 · end:667

### exec
phase:1380 · elseMana:1384 · costPick:1394 · turnSwitch:1416 · effect:1420 · denyTriggers:1449 · confirmOptional:1469 · castSpell:1489 · spellToGrave:1591 · enterBattle:1778 · leave:2140 · commandUnseal:2143 · attackSwap:2146 · attackSwapOrder:2149 · pickTrigger:2162 · stepTrigger:2165 · abilityEnd:2190 · kirifudash:2193 · attackEnd:2209 · linkRelease:2252 · hyperize:2270 · blockStep:2291 · attackResolve:2321 · directAttack:2350 · battle:2356 · battleWon:2540 · beforeBreak:2544 · breakShields:2552 · shieldTrigger:2894 · orderShieldTriggers:2897

### execLeave
stay:3453 · effects:3455 · flipSource:3458 · foeBreaksShield:3464 · releaseCellToHyper:3468 · tapSource:3481 · tapSelf:3484 · millCheck:3487 · shedUnder:3499 · underToDeckBottom:3514 · gearBack:3524 · awakenSelf:3534 · unflip:3537 · shedTop:3551 · seal:3565 · escape:3574 · selfToMana:3584 · destroySelf:3587 · shieldToGrave:3590 · forbiddenCores:3605 · detachGear:3615 · faceUpShieldDown:3620 · faceUpShieldToGrave:3631 · avertCost:3649 · payCards:3682 · destroyOther:3719

### execEffect
draw:3860 · addManaFromDeck:3893 · addShieldFromDeck:3895 · choose:3903 · nextSummonDiscount:3908 · sealSelf:3912 · sealToDeckBottom:3915 · useTopIfNamed:3922 · grSideways:3937 · grTopToMana:3944 · drawPerManaCivThenBottom:3951 · drawExtra:3959 · peekTopPlay:3962 · manaThenReveal:3974 · gStrikeUsed:3991 · kingCombine:3994 · gachinkoPlay:4006 · twinSpellsThenEnter:4028 · swapElementMana:4050 · markUsed:4077 · deckTopTo:4082 · revealUntilSameCost:4155 · discardRandom:4177 · discardSwap:4216 · faceDownShieldCards:4242 · topTwoAsShield:4252 · fightEach:4267 · payTopCard:4278 · paidSummon:4309 · searchEvolveOntoSource:4364 · revealTopMulticolor:4384 · kingSpellDone:4391 · destroyDuplicates:4395 · seal:4413 · repeatSummonTriggers:4417 · parityLock:4424 · stackTwo:4434 · linkGods:4456 · lockSpellCost:4480 · gachinkoRepeat:4490 · revealDistinctTypes:4518 · markUsed:4539 · lockSpellCiv:4542 · graveAuraByDestroyedCost:4559 · grTopToBottom:4576 · untapFormerUnder:4588 · underRandomToGrave:4592 · discardUnder:4606 · optional:4667 · opponentMay:4677 · sBack:4681 · ifChosen:4692 · repeat:4697 · chooseDest:4726 · revealTopAll:4746 · revealUntil:4773 · revealPairByDiscard:4829 · returnThisSpell:4839 · soulRelease:4842 · winIfLastUnder:4860 · extraTurnPerTop:4868 · moveUnderMany:4875 · revealTopLure:4911 · markCreature:4939 · swapShieldDeckTop:4943 · splitPiles:4970 · raceTopThree:4994 · tuckUnder:5024 · flipAll:5041 · flipChosenPsychic:5052 · lockCostOfChosen:5067 · hyperPerChosenCost:5078 · equipChosenWeapon:5083 · attachGear:5108 · buzzRenda:5138 · upToTimes:5178 · magibomber:5188 · attachSelfToAttacker:5222 · lookAttachAura:5227 · grPerOtherAura:5263 · moveAura:5272 · grPerExcess:5278 · recastSelf:5283 · kirikoSpells:5296 · jojoMax:5336 · magiFight:5344 · auraFromGrave:5350 · blockedFoeDown:5356 · revealUntilDestroySmaller:5361 · tapManaQuake:5372 · revealFoePickBury:5396 · budgetPutFromManaGrave:5411 · revealAllRacePutOne:5435 · holdInHyperspatial:5460 · returnHeld:5465 · equipFromHyper:5473 · chooseRace:5499 · revealSpellsUnderSelf:5517 · castSpellUnderSelf:5529 · sabakiZ:5547 · tamaseedsBecomeCreatures:5553 · zeronLink:5556 · zeronBirth:5565 · zeroFoePower:5579 · civBury:5582 · buryOrdered:5607 · voidChoice:5622 · voidPut:5658 · crossSelf:5671 · mustAttackDestroy:5673 · underShield:5680 · crossToEvent:5698 · recross:5702 · yobinionFor:5717 · evolveOntoSelf:5728 · launcherE:5755 · lockAllBut:5780 · manual:5798 · extraTurn:5810 · skipRestOfTurn:5815 · ownerTopOrBottom:5824 · chooseName:5837 · useOnce:5857 · zoneGate:5862 · dSwitchFlip:5864 · putPerOwnCost:5870 · winGame:5879 · breakShields:5883 · selfAction:5886 · turnStatic:5950 · playFree:5978 · cancelAttack:5995 · flipSelf:6002 · destroyTopCard:6026 · skipBattle:6044 · swapHandMana:6047 · redrawHand:6059 · splitFate:6069 · castSelfTwin:6100 · castOwnTwin:6105 · atNextTurnStart:6124 · atTurnEnd:6125 · useAbilityOf:6129 · godLink:6174 · godUnlink:6189 · swapGraveMana:6207 · shieldForce:6216 · dynamo:6232 · shieldPlus:6243 · handPlay:6285 · revealTopUse:6321 · ninjaChange:6411 · payMana:6431 · nextUseDiscount:6443 · reorderGr:6446 · peekTopVivid:6459 · auraFromMana:6477 · gatherAuras:6491 · moveAuraToOtherGr:6492 · destroyHostAfterBlock:6512 · revealDistinctRaces:6521 · chooseUntap:6541 · countOlUse:6554 · grSummon:6562 · afterAttack:6573 · unlockHyper:6581 · drawWhenDestroyed:6586 · protectBelowChosen:6590 · ownerChoose:6597 · deckSpellDuel:6609 · stealSpells:6638 · noUntapWhileSource:6660 · pickEachCivFromGrave:6665 · revealMatching:6685 · doubleNextEnterTrigger:6708 · borrowAbilities:6711 · bottomThenEvolveSelf:6719 · skipNextUntap:6729 · shuffleElement:6736 · chooseNumber:6749 · numberFromChosen:6759 · lookAtHand:6764 · tapOrUntap:6769 · millFoeUntilCreature:6787 · civPick:6809 · echoFoeHand:6844 · popcorn:6874 · duelistLink:6899 · foeManaZero:6927 · breakAllButChosen:6930 · markLeaveIfAttacked:6936 · bottomAndRevive:6939 · revealPerHit:6956 · holdTappedBySource:6963 · unblockedDynamoBreak:6966 · revealSpellToCast:6970 · foePicksMyHand:6987 · deckSameNameForChosen:6999 · colorlessExtraBreak:7004 · revealPick:7011 · handUnderCreature:7040 · formerAurasToHand:7054 · grPickSummon:7057 · formerUnderToHand:7076 · foeBuryFaceUp:7079 · putDragheartCreature:7098 · announce:7114 · loseGame:7117 · putSelfFromHand:7120 · fight:7123 · fightPair:7132 · gachinko:7169 · flipShieldFace:7196 · forceBlock:7202 · conditional:7211 · chooseOne:7216 · lookAtTop:7250 · pickAttackTarget:7253 · redirectAttack:7269 · putSelfOnto:7284 · becomeChosen:7297 · lockAttackUpToChosenCost:7306 · enterFromGrave:7313 · castManaTwins:7316 · mekuraidDone:7352 · powerMod:7358 · grantKeyword:7381 · move:7404 · foeTappedToPile:7410 · millUntil:7416 · ownerSacrifice:7426 · bounce:7431 · toHand:7432 · shieldToHand:7433 · graveyardToHand:7434 · toMana:7435 · toGraveyard:7436 · toShield:7437 · toDeckBottom:7438 · toDeckTop:7439 · putIntoBattle:7440 · destroy:7442 · ignoreStayThisTurn:7450 · tap:7453 · untap:7459 · turnFaceDown:7466 · putSelfIntoBattle:7471 · warpSummon:7478 · shuffleDeck:7490 · graveToDeckBottom:7497 · keepOneEachToDeck:7520 · graveyardToDeck:7571 · refreshHandShields:7602 · selfUnder:7633 · underOrShieldPile:7646 · revealTopUseOr:7694 · peekTopUse:7711 · revealTopCard:7746 · playRevealed:7803 · soulRaid:7827 · removeOwnSeals:7829 · equipEvolveLink:7831 · awakenLink:7834 · shieldGamble:7837 · playFromHandFree:7857

### execMove
abyss:8030 · battle:8039 · under:8059 · deckTop:8062 · deckBottom:8074 · shieldTop:8076

### emit
CARD_DRAWN:9011 · CREATURE_SUMMONED:9017 · CREATURE_DESTROYED:9111 · CARD_MOVED:9160 · CREATURE_LEFT:9199 · ATTACK_DECLARED:9211 · CREATURE_TAPPED:9242 · SHIELD_LEFT:9256 · UNDER_LEFT:9271 · CARD_TARGETED:9278 · BLOCKED:9285 · BATTLE_WON:9299 · TURN_STARTED:9315 · TURN_ENDED:9318 · BROKE_SHIELDS:9321 · SHIELD_BROKEN:9329 · SHIELD_ADDED:9334 · CARD_DISCARDED:9341 · CARD_PLAYED:9361 · SPELL_CAST:9371

