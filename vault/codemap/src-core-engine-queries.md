---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/queries.ts（1702行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L34 **export** fn `sealForQueries`
- L38 fn `cached`
- L48 **export** fn `def`
- L70 fn `creatureIfMet`
- L82 fn `asTamaseed`
- L90 fn `withGodLinks`
- L111 **export** fn `godLinkKinds`
- L118 **export** fn `psychicBackDef`
- L130 fn `withSouls`
- L150 fn `withSurvivors`
- L164 **export** fn `forbiddenDef`
- L188 **export** fn `isIgnored`
- L198 **export** fn `battleCards`
- L204 **export** fn `battleAndFields`
- L209 **export** fn `castleShields`
- L213 **export** fn `isCastleDef`
- L218 **export** fn `canSummonFromZone`
- L228 **export** fn `canChargeCard`
- L236 **export** fn `graveManaLocked`
- L242 **export** fn `zoneSummonSource`
- L259 fn `shieldCopyDef`
- L267 fn `hyperDef`
- L284 **export** fn `hyperizeCandidates`
- L302 **export** fn `manaHasAllCivs`
- L315 fn `payCivs`
- L322 fn `hasRace`
- L326 **export** fn `matchFilter`
- L336 **export** fn `matchTwinSpellSide`
- L345 fn `matchFilterImpl`
- L460 **export** fn `canTapAbility`
- L467 **export** fn `gearsOn`
- L472 **export** fn `matchFace`
- L495 **export** interface `ActiveStatic`
- L502 **export** fn `activeStatics`
- L506 fn `activeStaticsImpl`
- L527 **export** fn `abilitiesIgnored`
- L535 fn `turnIgnored`
- L549 fn `permanentIgnores`
- L560 **export** fn `spellEffectsIgnored`
- L567 fn `namedIgnored`
- L576 **export** fn `cardLabel`
- L593 **export** fn `shieldTriggerIgnored`
- L610 **export** fn `shieldTriggerLocked`
- L618 fn `ownerMatches`
- L622 fn `appliesToCreature`
- L632 fn `mergeKeywords`
- L647 **export** fn `keywords`
- L651 fn `keywordsImpl`
- L668 **export** fn `withoutAttackLocks`
- L674 **export** fn `ignoresAttackLocks`
- L678 **export** fn `power`
- L682 fn `powerImpl`
- L702 **export** fn `breakerCount`
- L722 fn `justDiving`
- L729 **export** fn `isUntargetable`
- L739 **export** fn `cannotBeAttacked`
- L745 **export** fn `oncePerTurnCostMods`
- L766 **export** fn `effectiveCost`
- L770 fn `effectiveCostImpl`
- L840 fn `civFloor`
- L845 **export** fn `evolveCount`
- L850 fn `bestEvolveTotal`
- L857 **export** fn `usesHyperEnergy`
- L865 **export** fn `sasageruCandidates`
- L877 **export** fn `minimalSacrifice`
- L892 **export** fn `playLimitReached`
- L907 **export** fn `isAura`
- L911 **export** fn `isCrossGear`
- L916 **export** fn `isGrCard`
- L921 **export** fn `canCross`
- L931 **export** fn `cannotLeaveNow`
- L941 **export** fn `cannotLose`
- L951 **export** fn `handProtected`
- L956 **export** fn `forcedAttackers`
- L961 **export** fn `entryBlocked`
- L972 **export** fn `useBlocked`
- L990 **export** fn `freeCross`
- L995 **export** fn `crossCost`
- L999 **export** fn `playRestriction`
- L1033 **export** fn `isSummoningSick`
- L1042 **export** fn `canAttackWith`
- L1046 fn `canAttackWithImpl`
- L1065 **export** fn `attackTargets`
- L1069 fn `attackTargetsImpl`
- L1108 **export** fn `blockersFor`
- L1137 fn `wantsPermanent`
- L1141 **export** fn `targetCandidates`
- L1170 **export** fn `countQuantity`
- L1196 **export** fn `evalCondition`
- L1363 fn `simpleSpec`
- L1368 **export** fn `multiEvolveSpec`
- L1373 **export** fn `evolveSourceCandidates`
- L1386 **export** fn `validEvolveSources`
- L1397 **export** fn `defaultEvolveSources`
- L1421 **export** fn `evolutionBases`
- L1437 fn `matchesEvolvesFrom`
- L1446 **export** fn `canBeEvolutionSource`
- L1460 **export** fn `choosePayment`
- L1467 **export** fn `untappedPaySources`
- L1475 **export** fn `manaNumber`
- L1480 **export** fn `payMana`
- L1528 fn `assignCivs`
- L1546 **export** fn `altCost`
- L1568 **export** fn `altPayment`
- L1573 **export** fn `altPlaysOf`
- L1588 **export** fn `altUsable`
- L1603 **export** fn `canPlayAlt`
- L1611 **export** fn `fushigiCandidates`
- L1615 **export** fn `canPlay`
- L1619 fn `canPlayImpl`
- L1639 **export** fn `untappedManaCount`
- L1644 **export** fn `resolvingSpells`
- L1651 **export** fn `handCards`
- L1658 **export** fn `zoneList`
- L1662 **export** fn `isIdle`
- L1666 **export** fn `instancesIn`
- L1671 **export** fn `attackSwapCandidates`
- L1698 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1198 · and:1200 · or:1202 · compare:1204 · attackedThisTurn:1209 · selfIsEvolution:1211 · summonedThisTurn:1217 · castThisTurn:1219 · turnTally:1221 · chosenDistinctNames:1231 · didNot:1235 · leftBattleThisTurn:1237 · shieldLeftThisTurn:1239 · enteredFreeThisTurn:1241 · nthAttackThisTurn:1243 · enteredNamedThisTurn:1245 · firstAttackThisTurn:1247 · crossed:1249 · entry:1253 · godLinked:1262 · shieldForce:1264 · selfPower:1268 · paidWithRace:1273 · hadUnderCost:1275 · godLinkCount:1277 · selfMatches:1279 · attackingPlayer:1281 · shieldAddedThisTurn:1283 · destroyedThisTurn:1285 · selfAttacking:1287 · civsInBattle:1289 · gearAttached:1301 · selfTapped:1305 · wonBattleThisTurn:1307 · selfEnteredThisTurn:1309 · attackedWithPower:1311 · subjectEnteredFree:1315 · enteredThisTurn:1317 · underCount:1321 · opponentTurn:1323 · inExtraTurn:1325 · shieldsBrokenThisTurn:1327 · playedFreeThisTurn:1329 · enteredByRevolution:1333 · usedThisTurn:1335 · chosenMatches:1337 · selfEnteredByAlt:1341 · selfHyper:1343 · selfSealed:1345 · manaPutThisTurn:1347 · selfUntappedAtStart:1349 · firstTapThisTurn:1351

