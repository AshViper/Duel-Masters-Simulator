---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10295行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L121 **export** interface `ApplyResult`
- L126 **export** fn `applyAction`
- L130 fn `applyOne`
- L145 **export** class `IllegalAction`
- L147 interface `Response`
- L218 **export** fn `describeTrigger`
- L228 **export** interface `PendingEffectItem`
- L240 **export** fn `pendingEffectList`
- L266 fn `civAssignable`
- L283 fn `bindSubjectFilters`
- L317 fn `bindCondition`
- L324 fn `bindEvent`
- L358 fn `bindChosen`
- L367 **export** class `Ctx`
- L10290 **export** fn `cancelableSource`

## メソッド

- L380 `handle`
- L508 `manualMoveByRule`
- L548 `manual`
- L556 `nextPhase`
- L563 `enterPhase`
- L569 `runPhase`
- L717 `turnSwitch`
- L774 `chargeMana`
- L787 `auraAttached`
- L797 `playCard`
- L911 `picksOwnShields`
- L917 `playAlt`
- L937 `payAlt`
- L1027 `battleBonus`
- L1046 `attack`
- L1084 `respond`
- L1107 `run`
- L1143 `insertFront`
- L1147 `flushTriggers`
- L1168 `faceDownUntapped`
- L1172 `offerHandTriggers`
- L1229 `pickManaToUntap`
- L1245 `gateCandidates`
- L1252 `gateReady`
- L1262 `fireZoneGates`
- L1278 `execZoneGate`
- L1321 `addTrigger`
- L1326 `execPickTrigger`
- L1352 `takeResponse`
- L1359 `holdDiscard`
- L1372 `noteUse`
- L1377 `effectTasks`
- L1382 `exec`
- L3002 `hasShieldTrigger`
- L3008 `execShieldTrigger`
- L3068 `spellTriggerGranted`
- L3075 `chosenCount`
- L3082 `conditionalTrigger`
- L3091 `execAttackSwap`
- L3175 `carryAttackCount`
- L3184 `stackFromBattle`
- L3215 `execCommandUnseal`
- L3272 `finalField`
- L3278 `sealsLocked`
- L3286 `sealCard`
- L3305 `afterSealRemoved`
- L3333 `crossGear`
- L3340 `godLinkHeads`
- L3359 `linkGod`
- L3370 `checkForcedAttack`
- L3376 `gearFromUnder`
- L3393 `godHead`
- L3397 `execLeave`
- L3888 `payCandidates`
- L3946 `execEffect`
- L8054 `useFree`
- L8101 `playFree`
- L8137 `becomeTopCreature`
- L8156 `execMove`
- L8298 `popTop`
- L8321 `faceUpShields`
- L8327 `removeFromShield`
- L8345 `placeOnShield`
- L8368 `putUnder`
- L8396 `deckLookReplaced`
- L8403 `underPlaced`
- L8409 `fireHyperspatialTriggers`
- L8424 `setTapped`
- L8433 `moveTo`
- L8443 `putEvolutionFree`
- L8490 `evolveTask`
- L8494 `putIntoBattle`
- L8516 `lookAtTop`
- L8674 `awakenLink`
- L8718 `equipEvolveLink`
- L8754 `splitGodLink`
- L8766 `unlink`
- L8788 `removeOwnSeals`
- L8823 `soulRaid`
- L8856 `withTargets`
- L9033 `abilityTasks`
- L9049 `fireElementEntered`
- L9059 `doublesLeave`
- L9066 `turnTriggers`
- L9076 `superTriggerLocked`
- L9080 `triggerFrom`
- L9150 `addSimultaneousSubject`
- L9162 `untapCreature`
- L9178 `graveWatchers`
- L9182 `awake`
- L9187 `triggerOthers`
- L9195 `whoMatches`
- L9200 `emit`
- L9590 `random`
- L9596 `shuffle`
- L9611 `topOfDeck`
- L9616 `draw`
- L9678 `deckToGrave`
- L9688 `shieldStays`
- L9692 `moveCard`
- L9995 `deckLockedBy`
- L10000 `checkStateBased`
- L10060 `gameOver`
- L10086 `sendUnderToDeckBottom`
- L10101 `avertLossFromHand`
- L10124 `avertLossDestroySelf`
- L10170 `avertLossDestroyOwn`
- L10216 `avertLossUnder`
- L10232 `avertLoss`
- L10276 `name`
- L10284 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:384 · CROSS:386 · HYPERIZE:399 · CANCEL_EFFECT:408 · CONCEDE:418 · MANUAL_MOVE:421 · MANUAL_TAP:432 · MANUAL_DRAW:437 · MANUAL_SHUFFLE:442 · MANUAL_POWER:447 · MANUAL_LOG:452 · NEXT_PHASE:462 · END_TURN:465 · CHARGE_MANA:468 · PLAY_CARD:470 · ATTACK:473 · TAP_ABILITY:475

### runPhase
start:576 · draw:662 · end:672

### exec
phase:1385 · elseMana:1389 · costPick:1399 · turnSwitch:1421 · effect:1425 · denyTriggers:1454 · confirmOptional:1474 · castSpell:1494 · spellToGrave:1597 · enterBattle:1791 · leave:2170 · commandUnseal:2173 · attackSwap:2176 · attackSwapOrder:2179 · pickTrigger:2192 · stepTrigger:2195 · abilityEnd:2220 · kirifudash:2223 · attackEnd:2239 · linkRelease:2282 · hyperize:2300 · blockStep:2321 · attackResolve:2352 · directAttack:2381 · battle:2387 · battleWon:2596 · beforeBreak:2600 · breakShields:2608 · shieldTrigger:2979 · orderShieldTriggers:2982

### execLeave
stay:3540 · effects:3543 · flipSource:3546 · foeBreaksShield:3552 · releaseCellToHyper:3556 · tapSource:3569 · tapSelf:3572 · millCheck:3575 · shedUnder:3587 · underToDeckBottom:3602 · gearBack:3612 · awakenSelf:3622 · unflip:3625 · shedTop:3639 · seal:3653 · escape:3662 · selfToMana:3672 · destroySelf:3675 · shieldToGrave:3678 · forbiddenCores:3693 · detachGear:3703 · faceUpShieldDown:3708 · faceUpShieldToGrave:3719 · avertCost:3737 · payCards:3770 · destroyOther:3807

### execEffect
draw:3956 · addManaFromDeck:3989 · addShieldFromDeck:3991 · choose:3999 · nextSummonDiscount:4004 · sealSelf:4015 · sealToDeckBottom:4018 · useTopIfNamed:4025 · enterOnCards:4040 · grSideways:4055 · grTopToMana:4062 · drawPerManaCivThenBottom:4069 · drawExtra:4077 · peekTopPlay:4080 · manaThenReveal:4092 · gStrikeUsed:4109 · kingCombine:4112 · gachinkoPlay:4124 · twinSpellsThenEnter:4146 · swapElementMana:4168 · markUsed:4195 · deckTopTo:4200 · revealUntilSameCost:4273 · discardRandom:4295 · discardSwap:4334 · faceDownShieldCards:4360 · topTwoAsShield:4370 · fightEach:4385 · payTopCard:4396 · paidSummon:4427 · searchEvolveOntoSource:4482 · revealTopMulticolor:4502 · kingSpellDone:4509 · destroyDuplicates:4513 · seal:4531 · repeatSummonTriggers:4535 · parityLock:4542 · stackTwo:4552 · linkGods:4574 · lockSpellCost:4598 · gachinkoRepeat:4608 · revealDistinctTypes:4640 · markUsed:4661 · lockSpellCiv:4664 · graveAuraByDestroyedCost:4681 · grTopToBottom:4698 · untapFormerUnder:4710 · underRandomToGrave:4714 · discardUnder:4728 · optional:4789 · opponentMay:4799 · sBack:4803 · ifChosen:4814 · repeat:4819 · chooseDest:4851 · revealTopAll:4871 · revealUntil:4898 · revealPairByDiscard:4961 · returnThisSpell:4971 · soulRelease:4974 · winIfLastUnder:4992 · extraTurnPerTop:5000 · moveUnderMany:5007 · revealTopLure:5043 · markCreature:5071 · swapShieldDeckTop:5075 · splitPiles:5102 · raceTopThree:5126 · tuckUnder:5156 · flipAll:5173 · flipChosenPsychic:5184 · lockCostOfChosen:5199 · hyperPerChosenCost:5210 · equipChosenWeapon:5215 · attachGear:5240 · buzzRenda:5270 · upToTimes:5310 · magibomber:5320 · attachSelfToAttacker:5354 · lookAttachAura:5359 · grPerOtherAura:5395 · moveAura:5404 · grPerExcess:5410 · recastSelf:5415 · kirikoSpells:5428 · jojoMax:5468 · magiFight:5476 · auraFromGrave:5482 · blockedFoeDown:5488 · revealUntilDestroySmaller:5493 · tapManaQuake:5504 · revealFoePickBury:5528 · budgetPutFromManaGrave:5543 · revealAllRacePutOne:5567 · holdInHyperspatial:5592 · returnHeld:5597 · equipFromHyper:5605 · chooseRace:5631 · revealSpellsUnderSelf:5649 · castSpellUnderSelf:5661 · sabakiZ:5679 · tamaseedsBecomeCreatures:5685 · zeronLink:5688 · zeronBirth:5697 · zeroFoePower:5711 · civBury:5714 · buryOrdered:5739 · voidChoice:5754 · voidPut:5790 · crossSelf:5803 · mustAttackDestroy:5805 · underShield:5812 · crossToEvent:5830 · recross:5834 · yobinionFor:5849 · evolveOntoSelf:5860 · launcherE:5887 · lockAllBut:5912 · manual:5930 · extraTurn:5942 · skipRestOfTurn:5947 · ownerTopOrBottom:5956 · chooseName:5969 · useOnce:5989 · zoneGate:5994 · dSwitchFlip:5996 · putPerOwnCost:6002 · winGame:6011 · breakShields:6015 · selfAction:6018 · turnStatic:6082 · unlinkGod:6110 · playFree:6129 · cancelAttack:6148 · flipSelf:6155 · destroyTopCard:6179 · skipBattle:6197 · swapHandMana:6200 · redrawHand:6212 · splitFate:6222 · castSelfTwin:6253 · castOwnTwin:6258 · atNextTurnStart:6277 · atTurnEnd:6278 · useAbilityOf:6282 · godLink:6327 · godUnlink:6342 · swapGraveMana:6353 · shieldForce:6362 · dynamo:6378 · shieldPlus:6389 · handPlay:6431 · revealTopUse:6467 · ninjaChange:6557 · payMana:6577 · nextUseDiscount:6589 · reorderGr:6592 · peekTopVivid:6605 · auraFromMana:6623 · gatherAuras:6637 · moveAuraToOtherGr:6638 · destroyHostAfterBlock:6658 · revealDistinctRaces:6667 · chooseUntap:6687 · countOlUse:6700 · grSummon:6708 · afterAttack:6719 · unlockHyper:6727 · drawWhenDestroyed:6732 · protectBelowChosen:6736 · ownerChoose:6743 · deckSpellDuel:6755 · stealSpells:6784 · noUntapWhileSource:6806 · pickEachCivFromGrave:6811 · revealMatching:6831 · doubleNextEnterTrigger:6856 · borrowAbilities:6859 · bottomThenEvolveSelf:6867 · skipNextUntap:6877 · shuffleElement:6884 · chooseNumber:6897 · numberFromChosen:6907 · lookAtHand:6912 · tapOrUntap:6917 · millFoeUntilCreature:6935 · civPick:6957 · echoFoeHand:6992 · popcorn:7022 · duelistLink:7047 · foeManaZero:7075 · breakAllButChosen:7078 · markLeaveIfAttacked:7084 · bottomAndRevive:7087 · revealPerHit:7104 · holdTappedBySource:7111 · unblockedDynamoBreak:7114 · revealSpellToCast:7118 · foePicksMyHand:7135 · deckSameNameForChosen:7147 · colorlessExtraBreak:7152 · revealPick:7159 · handUnderCreature:7188 · formerAurasToHand:7202 · grPickSummon:7205 · formerUnderToHand:7224 · foeBuryFaceUp:7227 · putDragheartCreature:7246 · announce:7262 · loseGame:7265 · putSelfFromHand:7268 · fight:7271 · fightPair:7280 · gachinko:7317 · flipShieldFace:7345 · swapBlocker:7351 · gearAndHost:7359 · forceBlock:7370 · conditional:7379 · chooseOne:7384 · lookAtTop:7418 · pickAttackTarget:7421 · redirectAttack:7437 · putSelfOnto:7452 · becomeChosen:7465 · lockAttackUpToChosenCost:7474 · enterFromGrave:7481 · castManaTwins:7484 · mekuraidDone:7520 · powerMod:7526 · grantKeyword:7549 · move:7572 · foeTappedToPile:7578 · millUntil:7584 · ownerSacrifice:7594 · bounce:7599 · toHand:7600 · shieldToHand:7601 · graveyardToHand:7602 · toMana:7603 · toGraveyard:7604 · toShield:7605 · toDeckBottom:7606 · toDeckTop:7607 · putIntoBattle:7608 · destroy:7610 · ignoreStayThisTurn:7621 · tap:7624 · untap:7630 · turnFaceDown:7637 · putSelfIntoBattle:7642 · warpSummon:7649 · shuffleDeck:7661 · graveToDeckBottom:7668 · keepOneEachToDeck:7691 · graveyardToDeck:7742 · refreshHandShields:7773 · selfUnder:7804 · underOrShieldPile:7817 · revealTopUseOr:7865 · peekTopUse:7882 · revealTopCard:7917 · playRevealed:7974 · soulRaid:7998 · removeOwnSeals:8000 · equipEvolveLink:8002 · awakenLink:8005 · shieldGamble:8008 · playFromHandFree:8028

### execMove
abyss:8201 · battle:8210 · under:8230 · deckTop:8233 · deckBottom:8245 · shieldTop:8247

### emit
CARD_DRAWN:9206 · CREATURE_SUMMONED:9212 · CREATURE_DESTROYED:9306 · CARD_MOVED:9355 · CREATURE_LEFT:9394 · ATTACK_DECLARED:9406 · CREATURE_TAPPED:9437 · SHIELD_LEFT:9451 · UNDER_LEFT:9466 · CARD_TARGETED:9473 · BLOCKED:9480 · BATTLE_WON:9494 · TURN_STARTED:9510 · TURN_ENDED:9513 · BROKE_SHIELDS:9516 · SHIELD_BROKEN:9524 · SHIELD_ADDED:9529 · CARD_DISCARDED:9536 · CARD_PLAYED:9563 · SPELL_CAST:9573

