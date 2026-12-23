---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（9811行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L119 **export** interface `ApplyResult`
- L124 **export** fn `applyAction`
- L128 fn `applyOne`
- L143 **export** class `IllegalAction`
- L145 interface `Response`
- L213 **export** fn `describeTrigger`
- L223 **export** interface `PendingEffectItem`
- L235 **export** fn `pendingEffectList`
- L261 fn `civAssignable`
- L278 fn `bindSubjectFilters`
- L310 fn `bindCondition`
- L317 fn `bindEvent`
- L348 **export** class `Ctx`
- L9806 **export** fn `cancelableSource`

## メソッド

- L361 `handle`
- L482 `manualMoveByRule`
- L522 `manual`
- L530 `nextPhase`
- L537 `enterPhase`
- L543 `runPhase`
- L691 `turnSwitch`
- L748 `chargeMana`
- L761 `auraAttached`
- L771 `playCard`
- L885 `picksOwnShields`
- L891 `playAlt`
- L911 `payAlt`
- L1001 `battleBonus`
- L1018 `attack`
- L1052 `respond`
- L1075 `run`
- L1111 `insertFront`
- L1115 `flushTriggers`
- L1136 `faceDownUntapped`
- L1140 `offerHandTriggers`
- L1197 `pickManaToUntap`
- L1213 `gateCandidates`
- L1220 `gateReady`
- L1230 `fireZoneGates`
- L1246 `execZoneGate`
- L1289 `addTrigger`
- L1294 `execPickTrigger`
- L1320 `takeResponse`
- L1327 `holdDiscard`
- L1340 `noteUse`
- L1345 `effectTasks`
- L1350 `exec`
- L2789 `hasShieldTrigger`
- L2795 `execShieldTrigger`
- L2854 `spellTriggerGranted`
- L2861 `chosenCount`
- L2868 `conditionalTrigger`
- L2877 `execAttackSwap`
- L2961 `carryAttackCount`
- L2970 `stackFromBattle`
- L3001 `execCommandUnseal`
- L3058 `finalField`
- L3064 `sealsLocked`
- L3072 `sealCard`
- L3091 `afterSealRemoved`
- L3119 `crossGear`
- L3126 `godLinkHeads`
- L3143 `linkGod`
- L3154 `checkForcedAttack`
- L3160 `gearFromUnder`
- L3177 `godHead`
- L3181 `execLeave`
- L3651 `payCandidates`
- L3706 `execEffect`
- L7652 `useFree`
- L7699 `playFree`
- L7735 `becomeTopCreature`
- L7754 `execMove`
- L7893 `popTop`
- L7916 `faceUpShields`
- L7922 `removeFromShield`
- L7940 `placeOnShield`
- L7963 `putUnder`
- L7989 `deckLookReplaced`
- L7996 `underPlaced`
- L8002 `fireHyperspatialTriggers`
- L8017 `setTapped`
- L8026 `moveTo`
- L8036 `putEvolutionFree`
- L8083 `evolveTask`
- L8087 `putIntoBattle`
- L8109 `lookAtTop`
- L8265 `awakenLink`
- L8300 `equipEvolveLink`
- L8335 `unlink`
- L8357 `removeOwnSeals`
- L8392 `soulRaid`
- L8425 `withTargets`
- L8599 `abilityTasks`
- L8615 `fireElementEntered`
- L8625 `doublesLeave`
- L8632 `turnTriggers`
- L8641 `triggerFrom`
- L8710 `addSimultaneousSubject`
- L8722 `untapCreature`
- L8738 `graveWatchers`
- L8742 `awake`
- L8747 `triggerOthers`
- L8755 `whoMatches`
- L8760 `emit`
- L9133 `random`
- L9139 `shuffle`
- L9154 `topOfDeck`
- L9159 `draw`
- L9221 `deckToGrave`
- L9231 `shieldStays`
- L9235 `moveCard`
- L9530 `deckLockedBy`
- L9535 `checkStateBased`
- L9591 `gameOver`
- L9617 `sendUnderToDeckBottom`
- L9632 `avertLossFromHand`
- L9649 `avertLossDestroySelf`
- L9686 `avertLossDestroyOwn`
- L9732 `avertLossUnder`
- L9748 `avertLoss`
- L9792 `name`
- L9800 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:365 · CROSS:367 · HYPERIZE:380 · CANCEL_EFFECT:389 · CONCEDE:399 · MANUAL_MOVE:402 · MANUAL_TAP:413 · MANUAL_DRAW:418 · MANUAL_SHUFFLE:423 · MANUAL_POWER:428 · MANUAL_LOG:433 · NEXT_PHASE:443 · END_TURN:446 · CHARGE_MANA:449 · PLAY_CARD:451 · ATTACK:454 · TAP_ABILITY:456

### runPhase
start:550 · draw:636 · end:646

### exec
phase:1353 · elseMana:1357 · costPick:1367 · turnSwitch:1389 · effect:1393 · denyTriggers:1422 · confirmOptional:1442 · castSpell:1462 · spellToGrave:1564 · enterBattle:1749 · leave:2104 · commandUnseal:2107 · attackSwap:2110 · attackSwapOrder:2113 · pickTrigger:2126 · stepTrigger:2129 · abilityEnd:2154 · kirifudash:2157 · attackEnd:2173 · linkRelease:2216 · hyperize:2234 · blockStep:2255 · attackResolve:2284 · battle:2311 · battleWon:2466 · beforeBreak:2470 · breakShields:2478 · shieldTrigger:2766 · orderShieldTriggers:2769

### execLeave
stay:3324 · flipSource:3326 · foeBreaksShield:3332 · releaseCellToHyper:3336 · tapSource:3349 · tapSelf:3352 · millCheck:3355 · shedUnder:3367 · underToDeckBottom:3382 · gearBack:3392 · awakenSelf:3402 · unflip:3405 · shedTop:3419 · seal:3433 · escape:3442 · selfToMana:3452 · destroySelf:3455 · shieldToGrave:3458 · forbiddenCores:3473 · detachGear:3483 · faceUpShieldDown:3488 · faceUpShieldToGrave:3499 · avertCost:3517 · payCards:3550 · destroyOther:3587

### execEffect
draw:3713 · addManaFromDeck:3746 · addShieldFromDeck:3748 · choose:3756 · nextSummonDiscount:3761 · sealSelf:3765 · sealToDeckBottom:3768 · useTopIfNamed:3775 · grSideways:3790 · grTopToMana:3797 · drawPerManaCivThenBottom:3804 · drawExtra:3812 · peekTopPlay:3815 · manaThenReveal:3827 · gStrikeUsed:3844 · kingCombine:3847 · gachinkoPlay:3859 · twinSpellsThenEnter:3880 · swapElementMana:3902 · markUsed:3929 · deckTopTo:3934 · revealUntilSameCost:4004 · discardRandom:4026 · discardSwap:4065 · faceDownShieldCards:4091 · topTwoAsShield:4101 · fightEach:4116 · payTopCard:4127 · paidSummon:4158 · searchEvolveOntoSource:4213 · revealTopMulticolor:4233 · kingSpellDone:4240 · destroyDuplicates:4244 · seal:4262 · repeatSummonTriggers:4266 · parityLock:4273 · stackTwo:4283 · linkGods:4305 · lockSpellCost:4329 · gachinkoRepeat:4339 · revealDistinctTypes:4366 · markUsed:4387 · lockSpellCiv:4390 · graveAuraByDestroyedCost:4407 · grTopToBottom:4424 · untapFormerUnder:4436 · underRandomToGrave:4440 · discardUnder:4454 · optional:4515 · opponentMay:4525 · sBack:4529 · ifChosen:4540 · repeat:4545 · chooseDest:4574 · revealTopAll:4594 · revealUntil:4621 · revealPairByDiscard:4672 · returnThisSpell:4682 · soulRelease:4685 · winIfLastUnder:4703 · extraTurnPerTop:4711 · moveUnderMany:4718 · revealTopLure:4754 · markCreature:4782 · swapShieldDeckTop:4786 · splitPiles:4813 · raceTopThree:4837 · tuckUnder:4867 · flipAll:4884 · flipChosenPsychic:4894 · lockCostOfChosen:4909 · hyperPerChosenCost:4920 · equipChosenWeapon:4925 · attachGear:4950 · buzzRenda:4980 · upToTimes:5020 · magibomber:5030 · attachSelfToAttacker:5064 · lookAttachAura:5069 · grPerOtherAura:5105 · moveAura:5114 · grPerExcess:5120 · recastSelf:5125 · kirikoSpells:5138 · jojoMax:5178 · magiFight:5186 · auraFromGrave:5192 · blockedFoeDown:5198 · revealUntilDestroySmaller:5203 · tapManaQuake:5214 · revealFoePickBury:5238 · budgetPutFromManaGrave:5253 · revealAllRacePutOne:5277 · holdInHyperspatial:5302 · returnHeld:5307 · equipFromHyper:5315 · chooseRace:5341 · revealSpellsUnderSelf:5359 · castSpellUnderSelf:5371 · sabakiZ:5389 · tamaseedsBecomeCreatures:5395 · zeronLink:5398 · zeronBirth:5407 · zeroFoePower:5421 · civBury:5424 · buryOrdered:5449 · voidChoice:5464 · voidPut:5500 · crossSelf:5513 · mustAttackDestroy:5515 · underShield:5522 · crossToEvent:5540 · recross:5544 · yobinionFor:5559 · evolveOntoSelf:5570 · launcherE:5597 · lockAllBut:5622 · manual:5640 · extraTurn:5652 · skipRestOfTurn:5657 · ownerTopOrBottom:5666 · chooseName:5679 · useOnce:5699 · zoneGate:5704 · dSwitchFlip:5706 · winGame:5712 · breakShields:5716 · selfAction:5719 · turnStatic:5783 · playFree:5811 · cancelAttack:5828 · flipSelf:5835 · destroyTopCard:5858 · redrawHand:5876 · splitFate:5886 · castSelfTwin:5917 · castOwnTwin:5922 · atNextTurnStart:5941 · atTurnEnd:5942 · useAbilityOf:5955 · godLink:6000 · godUnlink:6015 · swapGraveMana:6033 · shieldForce:6042 · dynamo:6058 · shieldPlus:6069 · handPlay:6111 · revealTopUse:6147 · ninjaChange:6237 · payMana:6257 · nextUseDiscount:6269 · reorderGr:6272 · peekTopVivid:6285 · auraFromMana:6303 · gatherAuras:6317 · moveAuraToOtherGr:6318 · destroyHostAfterBlock:6338 · revealDistinctRaces:6347 · chooseUntap:6367 · countOlUse:6380 · grSummon:6388 · afterAttack:6399 · unlockHyper:6407 · drawWhenDestroyed:6412 · protectBelowChosen:6416 · ownerChoose:6423 · deckSpellDuel:6435 · stealSpells:6464 · noUntapWhileSource:6486 · pickEachCivFromGrave:6491 · revealMatching:6511 · doubleNextEnterTrigger:6534 · borrowAbilities:6537 · bottomThenEvolveSelf:6545 · skipNextUntap:6555 · shuffleElement:6558 · chooseNumber:6571 · lookAtHand:6581 · tapOrUntap:6586 · millFoeUntilCreature:6604 · civPick:6626 · echoFoeHand:6661 · popcorn:6691 · duelistLink:6716 · foeManaZero:6744 · breakAllButChosen:6747 · markLeaveIfAttacked:6753 · bottomAndRevive:6756 · revealPerHit:6773 · holdTappedBySource:6780 · unblockedDynamoBreak:6783 · revealSpellToCast:6787 · foePicksMyHand:6804 · deckSameNameForChosen:6816 · colorlessExtraBreak:6821 · revealPick:6828 · handUnderCreature:6857 · formerAurasToHand:6871 · grPickSummon:6874 · formerUnderToHand:6893 · foeBuryFaceUp:6896 · loseGame:6915 · putSelfFromHand:6918 · fight:6921 · fightPair:6930 · gachinko:6967 · flipShieldFace:6993 · forceBlock:6999 · conditional:7003 · chooseOne:7008 · lookAtTop:7042 · pickAttackTarget:7045 · redirectAttack:7061 · putSelfOnto:7076 · becomeChosen:7089 · lockAttackUpToChosenCost:7098 · enterFromGrave:7105 · castManaTwins:7108 · mekuraidDone:7144 · powerMod:7150 · grantKeyword:7172 · move:7195 · ownerSacrifice:7197 · bounce:7202 · toHand:7203 · shieldToHand:7204 · graveyardToHand:7205 · toMana:7206 · toGraveyard:7207 · toShield:7208 · toDeckBottom:7209 · toDeckTop:7210 · putIntoBattle:7211 · destroy:7213 · ignoreStayThisTurn:7221 · tap:7224 · untap:7230 · turnFaceDown:7237 · putSelfIntoBattle:7242 · warpSummon:7249 · shuffleDeck:7261 · graveToDeckBottom:7268 · keepOneEachToDeck:7291 · graveyardToDeck:7342 · refreshHandShields:7372 · selfUnder:7403 · underOrShieldPile:7416 · revealTopUseOr:7464 · peekTopUse:7481 · revealTopCard:7516 · playRevealed:7573 · soulRaid:7596 · removeOwnSeals:7598 · equipEvolveLink:7600 · awakenLink:7603 · shieldGamble:7606 · playFromHandFree:7626

### execMove
abyss:7799 · battle:7808 · under:7828 · deckTop:7831 · deckBottom:7843 · shieldTop:7845

### emit
CARD_DRAWN:8766 · CREATURE_SUMMONED:8772 · CREATURE_DESTROYED:8865 · CARD_MOVED:8914 · CREATURE_LEFT:8953 · ATTACK_DECLARED:8965 · CREATURE_TAPPED:8990 · SHIELD_LEFT:9004 · UNDER_LEFT:9019 · CARD_TARGETED:9026 · BLOCKED:9033 · BATTLE_WON:9046 · TURN_STARTED:9062 · TURN_ENDED:9065 · BROKE_SHIELDS:9068 · SHIELD_BROKEN:9075 · SHIELD_ADDED:9080 · CARD_DISCARDED:9087 · CARD_PLAYED:9107 · SPELL_CAST:9116

