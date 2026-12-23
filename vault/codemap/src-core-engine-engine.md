---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（9412行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L116 **export** interface `ApplyResult`
- L121 **export** fn `applyAction`
- L125 fn `applyOne`
- L140 **export** class `IllegalAction`
- L142 interface `Response`
- L209 **export** fn `describeTrigger`
- L219 **export** interface `PendingEffectItem`
- L231 **export** fn `pendingEffectList`
- L257 fn `civAssignable`
- L274 fn `bindSubjectFilters`
- L306 fn `bindCondition`
- L313 fn `bindEvent`
- L343 **export** class `Ctx`
- L9407 **export** fn `cancelableSource`

## メソッド

- L356 `handle`
- L471 `manualMoveByRule`
- L511 `manual`
- L519 `nextPhase`
- L526 `enterPhase`
- L532 `runPhase`
- L678 `turnSwitch`
- L735 `chargeMana`
- L748 `playCard`
- L861 `picksOwnShields`
- L867 `playAlt`
- L887 `payAlt`
- L975 `battleBonus`
- L992 `attack`
- L1023 `respond`
- L1046 `run`
- L1082 `insertFront`
- L1086 `flushTriggers`
- L1107 `faceDownUntapped`
- L1111 `offerHandTriggers`
- L1162 `pickManaToUntap`
- L1178 `gateCandidates`
- L1185 `gateReady`
- L1195 `fireZoneGates`
- L1211 `execZoneGate`
- L1254 `addTrigger`
- L1259 `execPickTrigger`
- L1285 `takeResponse`
- L1292 `holdDiscard`
- L1305 `noteUse`
- L1310 `effectTasks`
- L1315 `exec`
- L2700 `hasShieldTrigger`
- L2706 `execShieldTrigger`
- L2764 `spellTriggerGranted`
- L2771 `chosenCount`
- L2778 `conditionalTrigger`
- L2787 `execAttackSwap`
- L2871 `carryAttackCount`
- L2880 `stackFromBattle`
- L2911 `execCommandUnseal`
- L2968 `finalField`
- L2974 `sealsLocked`
- L2982 `sealCard`
- L3001 `afterSealRemoved`
- L3029 `crossGear`
- L3036 `godLinkHeads`
- L3053 `linkGod`
- L3064 `checkForcedAttack`
- L3070 `gearFromUnder`
- L3087 `godHead`
- L3091 `execLeave`
- L3551 `payCandidates`
- L3606 `execEffect`
- L7305 `useFree`
- L7352 `playFree`
- L7389 `execMove`
- L7528 `popTop`
- L7551 `faceUpShields`
- L7557 `removeFromShield`
- L7575 `placeOnShield`
- L7598 `putUnder`
- L7624 `deckLookReplaced`
- L7631 `underPlaced`
- L7637 `fireHyperspatialTriggers`
- L7652 `setTapped`
- L7661 `moveTo`
- L7671 `putEvolutionFree`
- L7718 `evolveTask`
- L7722 `putIntoBattle`
- L7744 `lookAtTop`
- L7900 `awakenLink`
- L7935 `equipEvolveLink`
- L7970 `unlink`
- L7992 `removeOwnSeals`
- L8027 `soulRaid`
- L8060 `withTargets`
- L8234 `abilityTasks`
- L8250 `fireElementEntered`
- L8260 `doublesLeave`
- L8266 `triggerFrom`
- L8332 `addSimultaneousSubject`
- L8344 `untapCreature`
- L8360 `graveWatchers`
- L8364 `awake`
- L8369 `triggerOthers`
- L8377 `whoMatches`
- L8382 `emit`
- L8749 `random`
- L8755 `shuffle`
- L8770 `topOfDeck`
- L8775 `draw`
- L8837 `deckToGrave`
- L8847 `shieldStays`
- L8851 `moveCard`
- L9131 `deckLockedBy`
- L9136 `checkStateBased`
- L9192 `gameOver`
- L9218 `sendUnderToDeckBottom`
- L9233 `avertLossFromHand`
- L9250 `avertLossDestroySelf`
- L9287 `avertLossDestroyOwn`
- L9333 `avertLossUnder`
- L9349 `avertLoss`
- L9393 `name`
- L9401 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:360 · CROSS:362 · HYPERIZE:375 · CANCEL_EFFECT:384 · CONCEDE:394 · MANUAL_MOVE:397 · MANUAL_TAP:408 · MANUAL_DRAW:413 · MANUAL_SHUFFLE:418 · MANUAL_POWER:423 · MANUAL_LOG:428 · NEXT_PHASE:438 · END_TURN:441 · CHARGE_MANA:444 · PLAY_CARD:446 · ATTACK:449 · TAP_ABILITY:451

### runPhase
start:539 · draw:623 · end:633

### exec
phase:1318 · elseMana:1322 · costPick:1332 · turnSwitch:1354 · effect:1358 · denyTriggers:1387 · confirmOptional:1407 · castSpell:1427 · spellToGrave:1528 · enterBattle:1696 · leave:2050 · commandUnseal:2053 · attackSwap:2056 · attackSwapOrder:2059 · pickTrigger:2072 · stepTrigger:2075 · abilityEnd:2100 · kirifudash:2103 · attackEnd:2119 · linkRelease:2162 · hyperize:2180 · blockStep:2201 · attackResolve:2229 · battle:2255 · battleWon:2405 · beforeBreak:2409 · breakShields:2417 · shieldTrigger:2677 · orderShieldTriggers:2680

### execLeave
stay:3229 · flipSource:3231 · foeBreaksShield:3237 · releaseCellToHyper:3241 · tapSelf:3254 · millCheck:3257 · shedUnder:3269 · underToDeckBottom:3284 · gearBack:3294 · awakenSelf:3304 · unflip:3307 · shedTop:3321 · seal:3335 · escape:3344 · selfToMana:3354 · destroySelf:3357 · shieldToGrave:3360 · forbiddenCores:3375 · detachGear:3385 · faceUpShieldDown:3390 · faceUpShieldToGrave:3401 · avertCost:3419 · payCards:3452 · destroyOther:3489

### execEffect
draw:3613 · addManaFromDeck:3646 · addShieldFromDeck:3648 · choose:3656 · nextSummonDiscount:3661 · sealSelf:3665 · drawPerManaCivThenBottom:3668 · drawExtra:3676 · peekTopPlay:3679 · manaThenReveal:3691 · gStrikeUsed:3708 · kingCombine:3711 · gachinkoPlay:3723 · twinSpellsThenEnter:3744 · swapElementMana:3766 · markUsed:3793 · deckTopTo:3798 · revealUntilSameCost:3857 · discardRandom:3879 · discardSwap:3918 · paidSummon:3944 · searchEvolveOntoSource:3968 · revealTopMulticolor:3988 · kingSpellDone:3995 · destroyDuplicates:3999 · seal:4017 · repeatSummonTriggers:4021 · parityLock:4028 · stackTwo:4038 · linkGods:4060 · lockSpellCost:4084 · gachinkoRepeat:4094 · revealDistinctTypes:4121 · markUsed:4142 · lockSpellCiv:4145 · untapFormerUnder:4156 · underRandomToGrave:4160 · discardUnder:4174 · optional:4235 · opponentMay:4245 · sBack:4249 · ifChosen:4260 · repeat:4265 · chooseDest:4290 · revealTopAll:4310 · revealUntil:4337 · revealPairByDiscard:4388 · returnThisSpell:4398 · soulRelease:4401 · winIfLastUnder:4419 · extraTurnPerTop:4427 · moveUnderMany:4434 · revealTopLure:4470 · markCreature:4498 · swapShieldDeckTop:4502 · splitPiles:4529 · raceTopThree:4553 · tuckUnder:4583 · flipAll:4600 · flipChosenPsychic:4610 · lockCostOfChosen:4625 · hyperPerChosenCost:4636 · equipChosenWeapon:4641 · attachGear:4666 · buzzRenda:4696 · upToTimes:4736 · magibomber:4746 · attachSelfToAttacker:4780 · lookAttachAura:4785 · grPerOtherAura:4821 · moveAura:4830 · grPerExcess:4836 · recastSelf:4841 · kirikoSpells:4847 · jojoMax:4887 · magiFight:4895 · auraFromGrave:4901 · blockedFoeDown:4907 · revealUntilDestroySmaller:4912 · tapManaQuake:4923 · revealFoePickBury:4947 · budgetPutFromManaGrave:4962 · revealAllRacePutOne:4986 · holdInHyperspatial:5011 · returnHeld:5016 · equipFromHyper:5024 · chooseRace:5050 · revealSpellsUnderSelf:5068 · castSpellUnderSelf:5080 · sabakiZ:5098 · tamaseedsBecomeCreatures:5104 · zeronLink:5107 · zeronBirth:5116 · zeroFoePower:5130 · civBury:5133 · buryOrdered:5158 · voidChoice:5173 · voidPut:5209 · crossSelf:5222 · mustAttackDestroy:5224 · underShield:5231 · crossToEvent:5249 · recross:5253 · yobinionFor:5268 · evolveOntoSelf:5279 · launcherE:5306 · lockAllBut:5331 · manual:5349 · extraTurn:5361 · skipRestOfTurn:5366 · ownerTopOrBottom:5375 · chooseName:5388 · useOnce:5408 · zoneGate:5413 · dSwitchFlip:5415 · winGame:5421 · breakShields:5425 · selfAction:5428 · turnStatic:5485 · playFree:5513 · cancelAttack:5530 · flipSelf:5537 · destroyTopCard:5560 · splitFate:5575 · castSelfTwin:5606 · castOwnTwin:5611 · atNextTurnStart:5630 · atTurnEnd:5631 · useAbilityOf:5644 · godLink:5682 · godUnlink:5697 · swapGraveMana:5715 · shieldForce:5724 · dynamo:5740 · shieldPlus:5751 · handPlay:5793 · revealTopUse:5829 · ninjaChange:5919 · payMana:5939 · nextUseDiscount:5950 · reorderGr:5953 · peekTopVivid:5966 · auraFromMana:5984 · gatherAuras:5998 · moveAuraToOtherGr:5999 · destroyHostAfterBlock:6019 · revealDistinctRaces:6028 · chooseUntap:6048 · countOlUse:6061 · grSummon:6069 · afterAttack:6080 · unlockHyper:6088 · drawWhenDestroyed:6093 · protectBelowChosen:6097 · ownerChoose:6104 · deckSpellDuel:6116 · stealSpells:6145 · noUntapWhileSource:6167 · pickEachCivFromGrave:6172 · revealMatching:6192 · doubleNextEnterTrigger:6215 · borrowAbilities:6218 · bottomThenEvolveSelf:6226 · skipNextUntap:6236 · shuffleElement:6239 · chooseNumber:6252 · lookAtHand:6262 · tapOrUntap:6267 · millFoeUntilCreature:6285 · civPick:6307 · echoFoeHand:6342 · popcorn:6372 · duelistLink:6397 · foeManaZero:6425 · breakAllButChosen:6428 · markLeaveIfAttacked:6434 · bottomAndRevive:6437 · revealPerHit:6454 · holdTappedBySource:6461 · unblockedDynamoBreak:6464 · revealSpellToCast:6468 · foePicksMyHand:6485 · deckSameNameForChosen:6497 · colorlessExtraBreak:6502 · revealPick:6509 · handUnderCreature:6538 · formerUnderToHand:6552 · foeBuryFaceUp:6555 · loseGame:6574 · putSelfFromHand:6577 · fight:6580 · fightPair:6589 · gachinko:6626 · flipShieldFace:6652 · forceBlock:6658 · conditional:6662 · chooseOne:6667 · lookAtTop:6701 · pickAttackTarget:6704 · redirectAttack:6720 · putSelfOnto:6735 · becomeChosen:6748 · lockAttackUpToChosenCost:6757 · enterFromGrave:6764 · castManaTwins:6767 · mekuraidDone:6803 · powerMod:6809 · grantKeyword:6830 · move:6851 · ownerSacrifice:6853 · bounce:6858 · toHand:6859 · shieldToHand:6860 · graveyardToHand:6861 · toMana:6862 · toGraveyard:6863 · toShield:6864 · toDeckBottom:6865 · toDeckTop:6866 · putIntoBattle:6867 · destroy:6869 · ignoreStayThisTurn:6877 · tap:6880 · untap:6886 · turnFaceDown:6893 · putSelfIntoBattle:6898 · warpSummon:6905 · shuffleDeck:6917 · graveToDeckBottom:6924 · keepOneEachToDeck:6947 · graveyardToDeck:6998 · refreshHandShields:7028 · selfUnder:7059 · underOrShieldPile:7072 · revealTopUseOr:7120 · peekTopUse:7137 · revealTopCard:7172 · playRevealed:7229 · soulRaid:7252 · removeOwnSeals:7254 · equipEvolveLink:7256 · awakenLink:7259 · shieldGamble:7262 · playFromHandFree:7282

### execMove
abyss:7434 · battle:7443 · under:7463 · deckTop:7466 · deckBottom:7478 · shieldTop:7480

### emit
CARD_DRAWN:8388 · CREATURE_SUMMONED:8394 · CREATURE_DESTROYED:8486 · CARD_MOVED:8535 · CREATURE_LEFT:8574 · ATTACK_DECLARED:8586 · CREATURE_TAPPED:8611 · SHIELD_LEFT:8622 · UNDER_LEFT:8637 · CARD_TARGETED:8644 · BLOCKED:8651 · BATTLE_WON:8664 · TURN_STARTED:8679 · TURN_ENDED:8682 · BROKE_SHIELDS:8685 · SHIELD_BROKEN:8692 · SHIELD_ADDED:8697 · CARD_DISCARDED:8703 · CARD_PLAYED:8723 · SPELL_CAST:8732

