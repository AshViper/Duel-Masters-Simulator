---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（8889行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L115 **export** interface `ApplyResult`
- L120 **export** fn `applyAction`
- L124 fn `applyOne`
- L139 **export** class `IllegalAction`
- L141 interface `Response`
- L206 **export** fn `describeTrigger`
- L216 **export** interface `PendingEffectItem`
- L228 **export** fn `pendingEffectList`
- L254 fn `civAssignable`
- L271 fn `bindSubjectFilters`
- L303 fn `bindCondition`
- L310 fn `bindEvent`
- L339 **export** class `Ctx`
- L8884 **export** fn `cancelableSource`

## メソッド

- L352 `handle`
- L467 `manualMoveByRule`
- L507 `manual`
- L515 `nextPhase`
- L522 `enterPhase`
- L528 `runPhase`
- L674 `turnSwitch`
- L728 `chargeMana`
- L741 `playCard`
- L847 `picksOwnShields`
- L853 `playAlt`
- L873 `payAlt`
- L946 `battleBonus`
- L963 `attack`
- L993 `respond`
- L1016 `run`
- L1052 `insertFront`
- L1056 `flushTriggers`
- L1077 `faceDownUntapped`
- L1081 `offerHandTriggers`
- L1132 `pickManaToUntap`
- L1148 `gateCandidates`
- L1155 `gateReady`
- L1165 `fireZoneGates`
- L1181 `execZoneGate`
- L1224 `addTrigger`
- L1229 `execPickTrigger`
- L1255 `takeResponse`
- L1261 `effectTasks`
- L1266 `exec`
- L2566 `hasShieldTrigger`
- L2571 `execShieldTrigger`
- L2629 `spellTriggerGranted`
- L2636 `chosenCount`
- L2643 `conditionalTrigger`
- L2651 `execAttackSwap`
- L2732 `carryAttackCount`
- L2741 `stackFromBattle`
- L2772 `execCommandUnseal`
- L2829 `finalField`
- L2835 `sealsLocked`
- L2843 `sealCard`
- L2862 `afterSealRemoved`
- L2890 `crossGear`
- L2897 `godLinkHeads`
- L2914 `linkGod`
- L2924 `checkForcedAttack`
- L2929 `execLeave`
- L3332 `payCandidates`
- L3381 `execEffect`
- L6856 `useFree`
- L6903 `playFree`
- L6940 `execMove`
- L7076 `popTop`
- L7099 `faceUpShields`
- L7105 `removeFromShield`
- L7123 `placeOnShield`
- L7146 `putUnder`
- L7172 `deckLookReplaced`
- L7179 `underPlaced`
- L7185 `fireHyperspatialTriggers`
- L7200 `setTapped`
- L7208 `moveTo`
- L7218 `putEvolutionFree`
- L7265 `evolveTask`
- L7269 `putIntoBattle`
- L7291 `lookAtTop`
- L7447 `awakenLink`
- L7482 `equipEvolveLink`
- L7517 `unlink`
- L7539 `removeOwnSeals`
- L7574 `soulRaid`
- L7607 `withTargets`
- L7781 `abilityTasks`
- L7797 `fireElementEntered`
- L7807 `doublesLeave`
- L7813 `triggerFrom`
- L7869 `addSimultaneousSubject`
- L7881 `untapCreature`
- L7897 `graveWatchers`
- L7901 `awake`
- L7906 `triggerOthers`
- L7914 `whoMatches`
- L7919 `emit`
- L8278 `random`
- L8284 `shuffle`
- L8299 `topOfDeck`
- L8304 `draw`
- L8353 `deckToGrave`
- L8363 `shieldStays`
- L8367 `moveCard`
- L8614 `deckLockedBy`
- L8619 `checkStateBased`
- L8675 `gameOver`
- L8695 `sendUnderToDeckBottom`
- L8710 `avertLossFromHand`
- L8727 `avertLossDestroySelf`
- L8764 `avertLossDestroyOwn`
- L8810 `avertLossUnder`
- L8826 `avertLoss`
- L8870 `name`
- L8878 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:356 · CROSS:358 · HYPERIZE:371 · CANCEL_EFFECT:380 · CONCEDE:390 · MANUAL_MOVE:393 · MANUAL_TAP:404 · MANUAL_DRAW:409 · MANUAL_SHUFFLE:414 · MANUAL_POWER:419 · MANUAL_LOG:424 · NEXT_PHASE:434 · END_TURN:437 · CHARGE_MANA:440 · PLAY_CARD:442 · ATTACK:445 · TAP_ABILITY:447

### runPhase
start:535 · draw:619 · end:629

### exec
phase:1269 · elseMana:1273 · costPick:1283 · turnSwitch:1305 · effect:1309 · denyTriggers:1330 · confirmOptional:1350 · castSpell:1370 · spellToGrave:1463 · enterBattle:1629 · leave:1975 · commandUnseal:1978 · attackSwap:1981 · attackSwapOrder:1984 · pickTrigger:1997 · stepTrigger:2000 · abilityEnd:2025 · kirifudash:2028 · attackEnd:2044 · linkRelease:2081 · hyperize:2099 · blockStep:2120 · attackResolve:2148 · battle:2174 · battleWon:2298 · beforeBreak:2302 · breakShields:2310 · shieldTrigger:2543 · orderShieldTriggers:2546

### execLeave
stay:3034 · flipSource:3036 · tapSelf:3042 · millCheck:3045 · shedUnder:3057 · underToDeckBottom:3072 · gearBack:3082 · awakenSelf:3092 · unflip:3095 · shedTop:3104 · seal:3118 · escape:3127 · selfToMana:3137 · destroySelf:3140 · shieldToGrave:3143 · forbiddenCores:3158 · detachGear:3168 · faceUpShieldDown:3173 · faceUpShieldToGrave:3184 · avertCost:3202 · payCards:3235 · destroyOther:3272

### execEffect
draw:3388 · addManaFromDeck:3421 · addShieldFromDeck:3423 · choose:3431 · nextSummonDiscount:3436 · sealSelf:3440 · drawPerManaCivThenBottom:3443 · drawExtra:3451 · peekTopPlay:3454 · manaThenReveal:3466 · gStrikeUsed:3483 · kingCombine:3486 · gachinkoPlay:3498 · twinSpellsThenEnter:3519 · swapElementMana:3541 · markUsed:3568 · deckTopTo:3573 · revealUntilSameCost:3632 · discardRandom:3654 · destroyDuplicates:3689 · seal:3707 · repeatSummonTriggers:3711 · parityLock:3718 · stackTwo:3728 · linkGods:3750 · lockSpellCost:3774 · gachinkoRepeat:3784 · revealDistinctTypes:3808 · markUsed:3829 · lockSpellCiv:3832 · untapFormerUnder:3843 · underRandomToGrave:3847 · discardUnder:3861 · optional:3922 · opponentMay:3932 · sBack:3936 · ifChosen:3947 · repeat:3952 · chooseDest:3977 · revealTopAll:3997 · revealUntil:4024 · revealPairByDiscard:4070 · returnThisSpell:4080 · soulRelease:4083 · winIfLastUnder:4101 · extraTurnPerTop:4109 · moveUnderMany:4116 · revealTopLure:4152 · markCreature:4180 · swapShieldDeckTop:4184 · splitPiles:4211 · raceTopThree:4235 · tuckUnder:4265 · flipAll:4282 · flipChosenPsychic:4292 · lockCostOfChosen:4307 · hyperPerChosenCost:4318 · equipChosenWeapon:4323 · attachGear:4348 · buzzRenda:4378 · upToTimes:4418 · magibomber:4428 · attachSelfToAttacker:4462 · lookAttachAura:4467 · grPerOtherAura:4503 · moveAura:4512 · grPerExcess:4518 · recastSelf:4523 · kirikoSpells:4529 · jojoMax:4569 · magiFight:4577 · auraFromGrave:4583 · blockedFoeDown:4589 · revealUntilDestroySmaller:4594 · tapManaQuake:4605 · revealFoePickBury:4629 · budgetPutFromManaGrave:4644 · revealAllRacePutOne:4668 · holdInHyperspatial:4693 · returnHeld:4698 · equipFromHyper:4706 · chooseRace:4732 · revealSpellsUnderSelf:4750 · castSpellUnderSelf:4762 · sabakiZ:4780 · tamaseedsBecomeCreatures:4786 · zeronLink:4789 · zeronBirth:4798 · zeroFoePower:4812 · civBury:4815 · buryOrdered:4840 · voidChoice:4855 · voidPut:4891 · crossSelf:4904 · mustAttackDestroy:4906 · underShield:4913 · crossToEvent:4924 · recross:4928 · yobinionFor:4943 · evolveOntoSelf:4954 · launcherE:4981 · lockAllBut:5006 · manual:5024 · extraTurn:5036 · skipRestOfTurn:5041 · ownerTopOrBottom:5050 · chooseName:5063 · useOnce:5083 · zoneGate:5088 · dSwitchFlip:5090 · winGame:5096 · breakShields:5100 · selfAction:5103 · turnStatic:5160 · playFree:5188 · cancelAttack:5205 · flipSelf:5212 · destroyTopCard:5235 · splitFate:5250 · castSelfTwin:5281 · castOwnTwin:5286 · atNextTurnStart:5305 · atTurnEnd:5306 · useAbilityOf:5319 · godLink:5357 · godUnlink:5372 · swapGraveMana:5390 · shieldForce:5399 · dynamo:5415 · shieldPlus:5425 · handPlay:5467 · revealTopUse:5503 · ninjaChange:5593 · payMana:5613 · nextUseDiscount:5624 · reorderGr:5627 · peekTopVivid:5640 · auraFromMana:5658 · gatherAuras:5672 · moveAuraToOtherGr:5673 · destroyHostAfterBlock:5693 · revealDistinctRaces:5702 · chooseUntap:5722 · countOlUse:5735 · grSummon:5743 · afterAttack:5754 · unlockHyper:5762 · drawWhenDestroyed:5767 · protectBelowChosen:5771 · ownerChoose:5778 · deckSpellDuel:5790 · stealSpells:5819 · skipNextUntap:5841 · shuffleElement:5844 · chooseNumber:5857 · lookAtHand:5867 · tapOrUntap:5872 · millFoeUntilCreature:5890 · civPick:5912 · echoFoeHand:5947 · popcorn:5977 · duelistLink:6002 · foeManaZero:6030 · breakAllButChosen:6033 · markLeaveIfAttacked:6039 · bottomAndRevive:6042 · colorlessExtraBreak:6059 · revealPick:6066 · handUnderCreature:6095 · formerUnderToHand:6109 · foeBuryFaceUp:6112 · loseGame:6131 · putSelfFromHand:6134 · fight:6137 · fightPair:6145 · gachinko:6182 · flipShieldFace:6208 · forceBlock:6214 · conditional:6218 · chooseOne:6223 · lookAtTop:6256 · pickAttackTarget:6259 · redirectAttack:6275 · putSelfOnto:6290 · becomeChosen:6303 · lockAttackUpToChosenCost:6312 · enterFromGrave:6319 · castManaTwins:6322 · mekuraidDone:6358 · powerMod:6364 · grantKeyword:6385 · move:6405 · ownerSacrifice:6407 · bounce:6412 · toHand:6413 · shieldToHand:6414 · graveyardToHand:6415 · toMana:6416 · toGraveyard:6417 · toShield:6418 · toDeckBottom:6419 · toDeckTop:6420 · putIntoBattle:6421 · destroy:6423 · tap:6431 · untap:6437 · turnFaceDown:6444 · putSelfIntoBattle:6449 · warpSummon:6456 · shuffleDeck:6468 · graveToDeckBottom:6475 · keepOneEachToDeck:6498 · graveyardToDeck:6549 · refreshHandShields:6579 · selfUnder:6610 · underOrShieldPile:6623 · revealTopUseOr:6671 · peekTopUse:6688 · revealTopCard:6723 · playRevealed:6780 · soulRaid:6803 · removeOwnSeals:6805 · equipEvolveLink:6807 · awakenLink:6810 · shieldGamble:6813 · playFromHandFree:6833

### execMove
abyss:6985 · battle:6994 · under:7012 · deckTop:7015 · deckBottom:7027 · shieldTop:7029

### emit
CARD_DRAWN:7925 · CREATURE_SUMMONED:7931 · CREATURE_DESTROYED:8023 · CARD_MOVED:8066 · CREATURE_LEFT:8104 · ATTACK_DECLARED:8116 · CREATURE_TAPPED:8141 · SHIELD_LEFT:8152 · UNDER_LEFT:8167 · CARD_TARGETED:8174 · BLOCKED:8181 · BATTLE_WON:8193 · TURN_STARTED:8208 · TURN_ENDED:8211 · BROKE_SHIELDS:8214 · SHIELD_BROKEN:8221 · SHIELD_ADDED:8226 · CARD_DISCARDED:8232 · CARD_PLAYED:8252 · SPELL_CAST:8261

